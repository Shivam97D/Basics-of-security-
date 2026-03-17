const mongo = require('mongoose')

mongo.connect( "mongodb://127.0.0.1:27017/authantication_practice")

const userShema = mongo.Schema({
    name : String ,
    email : String ,
    age : Number ,
    password : String
})

module.exports = mongo.model( "user" , userShema ) ;