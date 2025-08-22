// npm i express cors dotenv nodemon jsonwebtoken mongoose bcryptjs nodemailer cookie-parser

require("dotenv").config();
const express = require("express");
const connectToDB = require("./config/db");
const cookieParser = require("cookie-parser");
const authRoutes = require('./routes/auth');
const userRoutes = require("./routes/user-routes");
const cors = require("cors");


const app = express();

app.use(express.json());
app.use(cookieParser());

const allowedOrigins = [process.env.FRONTEND_URL];
app.use(cors({origin : allowedOrigins, credentials : true}));

connectToDB();


app.use('/', authRoutes);
app.use('/', userRoutes);

const port = process.env.PORT;
app.listen(port, () => {
    console.log(`Server is running on port ${port}`); 
});