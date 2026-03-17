const express = require("express");
const app = express();
const path = require("path");
const userdb = require("./models/user");
const postdb = require("./models/post");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const cook = require("cookie-parser");
const cookieParser = require("cookie-parser");
const user = require("./models/user");
const post = require("./models/post");
// const { get } = require("mongoose");
const mongoose = require("mongoose");

app.set("view engine", "ejs");
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));
app.use(cookieParser());

app.get("/", (req, res) => {
  res.render("index");
});

app.post("/create", async (req, res) => {
  console.log("The req for the creation of the user is : ", req.body);
  let { name, email, password } = req.body;
  const checkUser = await userdb.findOne({ email: email });
  if (checkUser)
    console.log(
      "The duplicate user found.....!!!! cannot create account.......!!!!!!!",
      checkUser
    );
  else {
    bcrypt.genSalt(10, (err, salt) => {
      bcrypt.hash(password, salt, async (err, hash) => {
        const createdUser = await userdb.create({
          name,
          email,
          password: hash,
          raw_password: password,
        });
      });
    });

    const token = jwt.sign({ email: email }, "secret");
    res.cookie("token", token);

    console.log(
      "The user created succesffuly and the cookie is send successfully ......!!!!!!!"
    );
  }

  res.redirect("/login");
});

app.get("/login", (req, res) => {
  res.render("login");
});

app.post("/login", async (req, res) => {
  let { email, password } = req.body;
  const checkUser = await userdb.findOne({ email: email });
  if (!checkUser)
    console.log("No user found.....!!!! cannot login to account.......!!!!!!!");
  else {
    console.log("The req for the login of the user is : ", req.body);

    bcrypt.compare(password, checkUser.password, (err, result) => {
      if (result) {
        res.redirect("/profile");
        // res.render("logedin")    ;
      } else {
        res.send("something went wrong....!!!");
      }
    });

    const token = jwt.sign({ email: email }, "secret");
    res.cookie("token", token);

    console.log(
      "The user logind succesffuly and the cookie is send successfully ......!!!!!!!"
    );
  }
});

app.get("/profile", UserCheck, async (req, res) => {
  console.log(
    "The account that we verified by the custom middleware is : ",
    req.checkeduser
  );

  const getUser = await userdb
    .findOne({ email: req.checkeduser.email })
    .populate("posts");
  //  populate lets you call the ref given in mongodb

  // console.log('user is ' , getUser );

  res.render("profile", { user: getUser });
});

app.post("/posts/create", UserCheck, async (req, res) => {
  console.log(
    "The account that we verified by the custom middleware for the post creation is : ",
    req.checkeduser
  );

  const getUser = await userdb.findOne({ email: req.checkeduser.email });

  console.log("post is ", req.body);

  const newPost = await post.create({
    user: getUser._id,
    postData: req.body.postData,
  });

  getUser.posts.push(newPost._id);
  await getUser.save();
  console.log("and the post we created is : ", newPost.postData);

  res.redirect("/profile");
});


app.get("/like/:postid" , UserCheck , async ( req , res )=>{

    console.log('the like is ' , req.params.postid );
    
    const getPost = await post.findOne( { _id : req.params.postid });

    const getUser = await user.findOne( { email : req.checkeduser.email });
    const isliked = ( getPost.likes.indexOf( getUser._id ) === -1 );

    if( isliked ){
        getPost.likes.push( getUser._id );
    }
    else{
        getPost.likes.splice( getPost.likes.indexOf( getUser._id ) , 1 )
    }

    await getPost.save();
    // console.log('wow' , isliked);
    res.redirect("/profile")
})


app.get("/edit/post/:postid" , UserCheck , async (req , res ) =>{
  if (!mongoose.Types.ObjectId.isValid(req.params.postid)) {
    return res.status(400).send("Invalid post ID");
  }
  
  const thePost = await post.findOne( { _id : req.params.postid });
  const foundUser = await user.findOne( { email : req.checkeduser.email } )
  console.log('the get edit post request is here: ' ,  thePost  , foundUser  );
  res.render("edit-post" , { post : thePost , user : foundUser})
})

app.post( "/edit/post/:postid" ,  async ( req , res )=>{ 
    if (!mongoose.Types.ObjectId.isValid(req.params.postid)) {
        return res.status(400).send("Invalid post ID");
    }
    console.log('wowwww'  );
    let newPost = await  post.findOneAndUpdate( { _id : req.params.postid } , { postData : req.body.updatedData } , { extended : true } )
    // newPost = await  post.findOneAndUpdate( { _id : req.params.postid } , { postData : req.body.updatedData } , { extended : true } )
    console.log('teh new updated post is '  , newPost);
    
    res.redirect( "/profile" );
})



app.get("/logout", (req, res) => {
  res.cookie("token", "");
  res.redirect("/");
});

function UserCheck(req, res, next) {
  if (!req.cookies.token) {
    console.log("The user must login to see things");
    return  res.render("login");
  }

  console.log("teh token is : ", req.cookies.token);


  const data = jwt.verify(req.cookies.token, "secret");
  if (data) {
    console.log('the user from the userchek is ' , data );
    
    req.checkeduser = data;
    next();
  } else {
    res.send(
      "No such user found.....!!!! Please check email or the password.....!!!!!!!"
    );
    next();
  }
}

app.listen(3000, () => {
  console.log("The server is runnin on the port 3000 . ");
});
