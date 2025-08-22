

const jwt = require("jsonwebtoken");


const userAuthMiddleware = async(req, res, next) => {
    const {token} = req.cookies;

    if(!token) {
        return res.status(401).json({
            success : false,
            message : 'Not Authorized, Please login or register'
        });
    }

    try {
        const decodedToken = jwt.verify(token, process.env.JWT_SECRET_KEY);

        if(decodedToken) {
            req.userId = decodedToken.id;
        }
        else {
            return res.status(400).json({
                success : false,
                message : 'Not Authorized. Please login again'
            });
        }

        next();

    }catch(error) {
        console.log("Error : ", error);
        res.status(500).json({
            success : false,
            message : 'Some error occured. Please try again'
        })
        
    }

}


module.exports = userAuthMiddleware;