const express = require("express");
const { 
    regiterUser, 
    loginUser, 
    logoutUser, 
    sendVerificationOTP,
    verifyEmail, 
    isAuthenticated,
    resetPassword,
    sendResetOTP
} = require("../controllers/auth");
const userAuthMiddleware = require('../middleware/userAuth');

const router = express.Router();


router.post('/register', regiterUser);
router.post('/login', loginUser);
router.post('/logout', logoutUser);
router.post('/send-verify-otp', userAuthMiddleware, sendVerificationOTP);
router.post('/verify-account', userAuthMiddleware, verifyEmail);
router.get('/is-auth', userAuthMiddleware, isAuthenticated);
router.post('/send-reset-otp', sendResetOTP);
router.post('/reset-password', resetPassword);





module.exports = router;