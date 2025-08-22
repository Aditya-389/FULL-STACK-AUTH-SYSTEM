const userModel = require("../models/user");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const transporter = require("../config/nodemailer");
const {EMAIL_VERIFY_TEMPLATE, PASSWORD_RESET_TEMPLATE} = require('../config/emailTemplates') 

const regiterUser = async(req, res) => {
    const {username, email, password} = req.body;
    

    if(!username || !email || !password) {
        return res.status(400).json({
            success : false,
            message : "Missing details {name or email or password}"
        });
    }

    try {

        // Check if user already exists 
        const isAlreadyExist = await userModel.findOne({ email });
        if(isAlreadyExist) {
            return res.status(400).json({
                success : false,
                message : "User is already exists, Try with different username or email"
            });
        }

        // Else register user
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = new userModel({
            username,
            email,
            password : hashedPassword
        });

        await newUser.save();

        if(!newUser) {
           return res.status(400).json({
                success : false,
                message : "Unable to create user"
            });
        }


        // generate tokens 
        const secretKey = process.env.JWT_SECRET_KEY;
        const token = jwt.sign({
            id : newUser._id,   
        }, secretKey, { expiresIn : '7d' });


        res.cookie('token', token, {
            httpOnly : true,
            secure : process.env.NODE_ENV === 'production', // false for development envornment and true for production environment
            sameSite : process.env.NODE_ENV === 'production' ? 'none' : 'strict',
            maxAge : 7*24*60*60*1000, // 7days
        });

        // Sending welcome email
        const mailOptions = {
            from : process.env.SENDER_EMAIL,
            to : email,
            subject : 'Welcome to hood',
            text : `Welcome to hood my Nigga. Your account has been created with email id : ${email}`
        }
        await transporter.sendMail(mailOptions);


        return res.status(201).json({
            success: true,
            message: "New user created successfully",
            token
        });

    }catch(error) {
        console.log("Error : ", error);
        
        return res.status(500).json({
            success : false,
            message : "Some error occured . Please try again"
        });
    }
}


const loginUser = async(req, res) => {
    const {email, password} = req.body;

    if(!email || !password) {
        return res.status(400).json({
            success : false,
            message : "Email or password is missing"
        });
    }

    try {

        const user = await userModel.findOne({email});
        if(!user) {
            // user with this email does not exists 
            return res.status(400).json({
                success : false,
                message : 'Invalid email id'
            });
        }

        const isPasswordMatched = await bcrypt.compare(password, user.password);
        if(!isPasswordMatched) {
            return res.status(400).json({
                success : false,
                message : 'Invalid Password'
            });
        }

        const secretKey = process.env.JWT_SECRET_KEY;
        const token = jwt.sign({
            id : user._id,   
        }, secretKey, { expiresIn : '7d' });


        res.cookie('token', token, {
            httpOnly : true,
            secure : process.env.NODE_ENV === 'production', // false for development envornment and true for production environment
            sameSite : process.env.NODE_ENV === 'production' ? 'none' : 'strict',
            maxAge : 7*24*60*60*1000, // 7days
        });


        return res.status(201).json({
            success: true,
            message: "Login successfully",
            token
        });


    }catch(error) {
        console.log("Error : ", error);
        
        return res.status(500).json({
            success : false,
            message : "Some error occured . Please try again"
        });
    }
}

const logoutUser = async(req, res) => {
    try {
        res.clearCookie('token', {
            httpOnly : true,
            secure : process.env.NODE_ENV === 'production', // false for development envornment and true for production environment
            sameSite : process.env.NODE_ENV === 'production' ? 'none' : 'strict',
        });

        return res.status(200).json({
            success : true,
            message : "Logout successfull"
        });

    }catch(error){
        console.log("Error : ", error);
        
        return res.status(404).json({
            success : false,
            message : "Some error occured . Please try again"
        });
    }
}

const sendVerificationOTP = async(req, res) => {
    try {
        const userId = req.userId; // It comming from auth middleware, already in string so no need to destructure
        const user = await userModel.findById(userId);
        

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        if(user.isAccountVerified) {
            return res.status(400).json({
                success : false,
                message : "Account already verified"
            });
        }

        const OTP = String(Math.floor(100000 + Math.random()*900000)); // Generates a 6 digit random number

        user.verifyOTP = OTP;
        user.verifyOTPexpireAt = Date.now() + 24*60*60*1000;  // Valid for 1 day from the time it is generated
        
        await user.save();

        const mailOptions = {
           from : process.env.SENDER_EMAIL,
            to : user.email,
            subject : 'Account verification OTP',
           // text : `My nigga here is your OTP : ${OTP}`, 
            html : EMAIL_VERIFY_TEMPLATE.replace("{{otp}}", OTP).replace("{{email}}", user.email)
        }

        await transporter.sendMail(mailOptions);

        return res.status(200).json({
            success : true,
            message : "Verification mail send successfully"
        });


    }catch(error) {
        console.log("Error : ", error);
        
        return res.status(500).json({
            success : false,
            message : "Some error occured . Please try again"
        });
    }
}

const verifyEmail = async(req, res) => {
    // this userId we will get from middleware -> token
    const userId = req.userId;
    const {OTP} = req.body; // in json (object) format there for need to destructure it

    if(!userId || !OTP) {
        return res.status(400).json({
            success : false,
            message : 'Missing details (either userId or OTP)'
        });
    }

    try {
        const user = await userModel.findById(userId);
        if(!user) {
            return res.status(404).json({
                success : false,
                message : 'User not available'
            });
        }

        if(user.verifyOTP === '' || user.verifyOTP !== OTP) {
            return res.status(400).json({
                success : false,
                message : 'Invalid OTP'
            });
        }

        if(user.verifyOTPexpireAt < Date.now()) {
            // Already expired
            return res.status(400).json({
                success : false,
                message : 'OTP is Expired'
            });
        }

        user.isAccountVerified = true;
        user.verifyOTP = '';
        user.verifyOTPexpireAt = 0;

        await user.save();

        return res.status(200).json({
            success : true,
            message : "Email verified Successfully"
        });

    
    }catch(error) {
        console.log("Error : ", error);
        
        return res.status(500).json({
            success : false,
            message : "Some error occured . Please try again"
        });
    }
}

const isAuthenticated = async(req, res) => {
    try {

        return res.status(200).json({
            success : true,
            message : "User is already authenticated"
        });
        
    }catch(error) {
        console.log("Error : ", error);
        
        return res.status(500).json({
            success : false,
            message : "Some error occured . Please try again"
        });
    }
}

const sendResetOTP = async(req, res) => {
    try {
        const {email} = req.body;
        if(!email) {
            return res.status(400).json({
                success : false,
                message : "Email is required"
            });
        }

        const user = await userModel.findOne({email});

        if(!user) {
            return res.status(400).json({
                success : false,
                message : "user not found"
            });
        }

        // Generate one OTP -> will be saved in DB -> and sent on email
        
        const OTP = String(Math.floor(100000 + Math.random()*900000)); // Generates a 6 digit random number

        user.resetOTP = OTP;
        user.resetOTPexpireAt = Date.now() + 15*60*1000;  // Valid for 15 minutes from the time it is generated
        
        await user.save();

        const mailOptions = {
           from : process.env.SENDER_EMAIL,
            to : user.email,
            subject : 'Password Reset OTP',
            //text : `You short term memory nigga here is your OTP : ${OTP}`,
            html : PASSWORD_RESET_TEMPLATE.replace("{{otp}}", OTP).replace("{{email}}", user.email)
        }

        await transporter.sendMail(mailOptions);
        
        return res.status(200).json({
            success : true,
            message : "OTP send to your email for Password reset"
        });


    }catch(error) {
        console.log("Error : ", error);
        
        return res.status(500).json({
            success : false,
            message : "Some error occured . Please try again"
        });
    }
}

const resetPassword = async(req, res) => {
    try {
        const {email, otp, newPassword} = req.body;

        if(!email || !otp || !newPassword) {
            return res.status(400).json({
                success : false,
                message : "Email, OTP, newPassword is required"
            });
        }

        const user = await userModel.findOne({email});
        if(!user) {
            return res.status(400).json({
                success : false,
                message : "user not found"
            });
        }

        if(user.resetOTP === "" || user.resetOTP !== otp) {
            return res.status(400).json({
                success : false,
                message : "Invalid OTP"
            });
        }

        if(user.resetOTPexpireAt < Date.now()) {
            return res.status(400).json({
                success : false,
                message : "OTP is expired."
            });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);
        user.password = hashedPassword;
        user.resetOTP = "";
        user.resetOTPexpireAt = 0;

        await user.save();

        return res.status(200).json({
            success : true,
            message : "Password reset successfull."
        });

    }catch(error) {
        console.log("Error : ", error);
        
        return res.status(500).json({
            success : false,
            message : "Some error occured . Please try again"
        });
    }
}


module.exports = {
    regiterUser,
    loginUser,
    logoutUser,
    sendVerificationOTP,
    verifyEmail,
    isAuthenticated,
    sendResetOTP,
    resetPassword
}