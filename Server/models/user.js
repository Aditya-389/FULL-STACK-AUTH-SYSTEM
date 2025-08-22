const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    username : {
        type : String,
        required : true
    },
    email : {
        type : String,
        required : true,
        unique : true
    },
    password : {
        type : String,
        required : true
    },
    verifyOTP : {
        type : String,
        default : ''
    },
    verifyOTPexpireAt : {
        type : Number,
        default : 0
    },
    isAccountVerified : {
        type : Boolean,
        default : false
    },
    resetOTP : {
        type : String,
        default : ''
    },
    resetOTPexpireAt : {
        type : Number,
        default : 0
    }
});

/*
    If a model named "User" already exists in mongoose.models, use it.
    Otherwise, create a new one with userSchema.
*/
const userModel = mongoose.models.User || mongoose.model("User", userSchema);
module.exports = userModel;