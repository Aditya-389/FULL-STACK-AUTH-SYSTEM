
const userModel = require("../models/user");


const getUserData = async(req, res) => {
    try {
        const userId = req.userId;

        const user = await userModel.findById(userId);
        if(!user) {
            return res.status(400).json({
                success : false,
                message : "User not found"
            });
        }

        return res.status(200).json({
            success : true,
            userData : {
                name : user.username,
                isAccountVerified : user.isAccountVerified
            }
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
    getUserData
}