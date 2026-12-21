const userModel = require("../models/user.model");
const blacklistModel = require("../models/blacklist.model");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const cookieOptions = {
    httpOnly: true,
    secure: true,
    sameSite: "none",
    path: "/",
    maxAge: 24 * 60 * 60 * 1000
};
/**
 * 
 * @name registerUser
 * @description Register a new user
 * @access Public
 */

async function registerUser(req, res) {
    const { username, email, password } = req.body;
    if(!username || !email || !password) {
        return res.status(400).json({ message: "All fields are required" });
    }

    const userExists = await userModel.findOne({ email });
    if(userExists) {
        return res.status(400).json({ message: "User already exists" });
    }
    const hash = await bcrypt.hash(password, 10);

    const user = await userModel.create({
        username,
        email,
        password: hash
    });

    const token = jwt.sign({ id: user._id , username: user.username , email: user.email }, process.env.JWT_SECRET, { expiresIn: "1d" });

    res.cookie("token", token, cookieOptions);
    res.status(201).json({
        message: "User registered successfully",
        user: {
            id: user._id,
            username: user.username,
            email: user.email
        },
        token
    });
}

/**
 * @name loginUser
 * @description Login a user
 * @access Public
 */


async function loginUser(req, res) {
    const { email, password } = req.body;
    if(!email || !password) {
        return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await userModel.findOne({ email });
    if(!user) {
        return res.status(400).json({ message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if(!isMatch) {
        return res.status(400).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign({ id: user._id , username: user.username , email: user.email }, process.env.JWT_SECRET, { expiresIn: "1d" });
    res.cookie("token", token, cookieOptions);

    res.status(200).json({
        message: "User logged in successfully",
        user: {
            id: user._id,
            username: user.username,
            email: user.email
        },
        token
    });
}

async function logoutUser(req, res) {
    const token = req.cookies.token;
    if(!token) {
        return res.status(400).json({ message: "No token provided" });
    }

    // Blacklist the token
    await blacklistModel.create({ token });

    // Clear the token cookie
   res.clearCookie("token", {
    httpOnly: true,
    secure: true,
    sameSite: "none",
    path: "/"
});
    res.status(200).json({ message: "User logged out successfully" });
}

module.exports = {
    registerUser,
    loginUser,
    logoutUser
};
