const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');

const verifyToken = async (req, res, next) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        if (!token) {
            return res.status(401).json({ success: false, error: 'Access denied. No token provided.' });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;

        // Optional: Check if user still exists/active
        const user = await pool.query('SELECT * FROM users WHERE id = $1', [decoded.id]);
        if (user.rows.length === 0 || !user.rows[0].is_active) {
            return res.status(401).json({ success: false, error: 'User not found or inactive.' });
        }

        next();
    } catch (error) {
        return res.status(401).json({ success: false, error: 'Invalid token.' });
    }
};

const verifyRole = (roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({ success: false, error: 'Access denied. Insufficient permissions.' });
        }
        next();
    };
};

module.exports = { verifyToken, verifyRole };
