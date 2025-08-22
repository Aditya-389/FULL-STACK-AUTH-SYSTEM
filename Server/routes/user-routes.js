
const express = require("express");
const {getUserData} = require("../controllers/user-controller");
const userAuthMiddleware = require("../middleware/userAuth");


const router = express.Router();


router.get("/get-details", userAuthMiddleware, getUserData);



module.exports = router;