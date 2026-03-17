const express = require("express")
const app = express() 

app.get( "/" , function (req , res ){
    res.send("Here is the main page ........")
})

app.get( "/info" , function(req , res ){
    res.send("This is the info page")
})

app.listen(3000)
