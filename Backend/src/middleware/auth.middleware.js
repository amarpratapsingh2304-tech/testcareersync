const jwt = require('jsonwebtoken');
const blacklistModel = require('../models/blacklist.model');
async function authenticateToken(req, res, next) {
    const token = req.cookies.token; 
    
    if (!token) {
        return res.status(401).json({ message: 'Access Denied: No Token Provided' });
    }

    try {
        const isBlacklisted = await blacklistModel.findOne({ token });
        
        if (isBlacklisted) {
            return res.status(403).json({ message: 'Token is blacklisted' });
        }

        jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
            if (err) {
                return res.status(403).json({ message: 'Invalid Token' });
            }
            req.user = user;
            next();
        });
    } catch (error) {
        console.error("Error checking blacklist:", error);
        return res.status(500).json({ message: 'Internal Server Error' });
    }
}

module.exports = authenticateToken;