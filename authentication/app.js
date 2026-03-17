const cookieParser = require('cookie-parser');
const express = require('express');
const app = express() ;
const path = require('path') ;
const user = require( './modules/user')
const bcrypt = require( 'bcrypt')
const jwt = require( 'jsonwebtoken');


app.set( 'view engine' , 'ejs');
app.use( express.json() );
app.use( express.urlencoded( { extended : true }) );
app.use( express.static( path.join( __dirname , 'public')));
app.use( cookieParser() ) ;


let login = false ;

app.get( "/" , ( req , res )=> {
     // console.log('wow');
     res.render("index");
});

app.post('/create' ,  ( req ,res )=>{
     let { name , email , age , password } = req.body ;
     // console.log('here is the request to create the user : ' , { name , email , age , password }  );
     let newUser ;
     bcrypt.genSalt( 10 , ( err , salt )=>{
          bcrypt.hash( password , salt , async (err ,hash ) => {

               // the password is first salted with 10 rounds and then it is hashed useing hash and we store the same thing.
               newUser = await user.create({
                    name ,
                    email  ,
                    age  ,
                    password  : hash ,
               })

               let token = jwt.sign( { email } , "secret" ) ;
               res.cookie( "token" , token )
               login = true ;
               res.redirect('/');
          })
     } )

           console.log( 'The accepted req for creating task is : ' ,req.body , "and the new user is" , newUser);
})


app.get( '/logout' , ( req , res ) =>{
     res.cookie( "token" , "" )
     res.redirect( '/' )
})


app.get( '/login' , ( req , res ) =>{
     res.render( 'login' )
})

app.post( '/login' , async ( req , res ) =>{

     let getuser = await user.findOne( { email : req.body.email })

     if(  !getuser ) return res.send( "Something went wrong : 001 " ) ;

          bcrypt.compare( req.body.password , getuser.password , ( err , result )=>{
               if(result){
                    let token = jwt.sign({email : getuser.email} , "secret" )
                    res.cookie( "token" , token )
                    // res.send("You have logged in successfuly ......!!!!")
                    res.render('logedin')
               }
               else
               res.send("Something went wrong : 002 ")
          })
} )



app.listen(3000 , ()=>{
     console.log('running the server on 3000');
     
});