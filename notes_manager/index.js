const express = require("express");
const app = express() ;
const path = require("path")
const fs = require( "fs")



app.set( "view engine" , "ejs")
app.set('views', './views'); 
app.use( express.json() );
app.use( express.urlencoded( { extended : true }) )
app.use( express.static( path.join( __dirname , "public")))



// app.get("/" , ( req , res )=> {
//     fs.readdir( './tasks' , ( err , data )=>{
//         res.render( "index" ,{ files : data })
//     })
// });

app.get("/", (req, res) => {
    console.log("GET request to '/'");
    fs.readdir("./tasks", (err, data) => {
      if (err) {
        console.error("Error reading tasks directory:", err);
        res.status(500).send("Internal Server Error");
        return;
      }
      console.log("Files retrieved:", data);
      res.render("index", { files: data });
    });
  });


app.get("/tasks/:filename" , ( req , res )=> {
    fs.readFile( `./tasks/${ req.params.filename}` , "utf-8" , (err , data)=>{
        console.log( "The files to be read and redndered are : " , data , req.params.filename );
        res.render('more' , { data : data , filename : req.params.filename });
    })
});



app.post("/create" , ( req ,res )=>{
         console.log( "The accepted req for creating task is : " , req.body);
         if( req.body.title != "" ){
                fs.writeFile( `./tasks/${ req.body.title.split(" ").join("_")  }.txt` , req.body.description , (err)=>{
                    res.redirect("/");
                })
            }
        else{
            console.log("Enter a valid task....   Entered a task with no title");
            res.redirect("/");
        }
         
})

app.get("/rename/:filename" , ( req ,res )=>{

    const mfile =req.params.filename.split('.')[0].split("_").join(" ") ;
    fs.readFile( `./tasks/${req.params.filename}` , "utf-8" , (err , data)=>{
            // console.log( "The accepted req for renaming task is : " , mfile , data);
             res.render( "rename" , { data :data , file : mfile });
         } )
         
})

app.post( "/rename" , (req , res )=>{
    console.log('the request to rename is : ' , req.body.oldtitle, req.body.newtitle );

    const oldname = `${req.body.oldtitle.split("::")[1].split(" ").join("_")}.txt` ;
    const newname = `${req.body.newtitle.split(" ").join("_")}.txt`
    
    console.log('the file name is ' , oldname , newname);
    
    fs.rename( `./tasks/${oldname}` , `./tasks/${newname}`,( err)=>{
        res.redirect("/");
    }  )
})


app.listen(3000);