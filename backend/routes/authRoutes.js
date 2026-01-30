const express = require('express');
const { login, verify, register, changePassword, logout, forgotPassword, resetPassword, googleLogin, githubLogin } = require('../controllers/authController');
const { verifyToken } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', verifyToken, verify);
router.put('/change-password', verifyToken, changePassword);
router.post('/logout', logout);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password/:token', resetPassword);
router.post('/reset-password', resetPassword);
router.post('/google', googleLogin);
router.post('/github', githubLogin);

module.exports = router;
