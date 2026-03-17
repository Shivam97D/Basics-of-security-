const mongoose = require('mongoose');

mongoose.connect( "mongodb://127.0.0.1:27017/dbfordataassociation");

const userSchema = mongoose.Schema({
    name : { type : String } ,
    email : String ,
    posts : [{
        type : mongoose.Schema.Types.ObjectId ,
        ref : 'Post'
    }]
})


module.exports = mongoose.model( "user" , userSchema );
