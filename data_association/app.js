const express = require('express');
const app = express() ;
const path = require('path') ;
const userModel = require('./modules/user');
const postModel = require('./modules/post');


app.set( 'view engine' , 'ejs');
app.use( express.json() );
app.use( express.urlencoded( { extended : true }) );
app.use( express.static( path.join( __dirname , 'public')));

app.get('/' , ( req , res )=> {
     res.send('Welcome');
});

app.get('/create' , async ( req ,res )=>{
     let createduser = await userModel.create({
          name : "Shivam" ,
          email : "shivam@gmail.com"
     })
     res.send(createduser);
})


app.get( "/post/create" , async ( req , res ) =>{
     let post = await postModel.create({
          postData : "The new post..........!!!!! wow........!!!!!", 
          user : "66e80f372fb08b3381f23c04" 
     })

     let user = await userModel.findOne( { _id : "66e80f372fb08b3381f23c04" });
     user.posts.push( post.id );
     await user.save() ; 
     res.send({ post, user});
})


app.listen(3000);