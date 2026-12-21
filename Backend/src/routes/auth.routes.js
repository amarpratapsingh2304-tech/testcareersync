const express= require("express");
const authRouter= express.Router();
const { registerUser,loginUser,logoutUser } = require("../controllers/auth.controller");
const authenticateToken = require('../middleware/auth.middleware');
/**
 * @route POST /api/auth/register
 * @description Register a new user
 * @access Public
 */
authRouter.post('/register', registerUser);

/**
 * @route POST /api/auth/login
 * @description Login a user
 * @access Public
 */

authRouter.post('/login', loginUser);

/**
 * @route GET /api/auth/logout
 * @description Logout a user and blacklist the token
 * @access Public
 */
authRouter.get('/logout', logoutUser);
/** 
 * @route GET /api/auth/me
 * @description Get the currently logged-in user's information
 * @access Private
 */
authRouter.get('/me', authenticateToken, (req, res) => {
    const user = req.user; 
    if (!user) {
        return res.status(401).json({ message: 'Unauthorized' });
    }
    res.status(200).json({ user:
        {
            id: user.id,
            username: user.username,
            email: user.email
        }
     });
});

module.exports= authRouter;
