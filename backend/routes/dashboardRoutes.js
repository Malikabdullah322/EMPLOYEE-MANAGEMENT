const express = require('express');
const { verifyToken, verifyRole } = require('../middleware/authMiddleware');
const { getSummary, getEmployeeSummary } = require('../controllers/dashboardController');

const router = express.Router();

router.get('/summary', verifyToken, verifyRole(['admin', 'manager']), getSummary);
router.get('/stats', verifyToken, verifyRole(['admin', 'manager']), getSummary);
router.get('/attendance-summary', verifyToken, verifyRole(['admin', 'manager']), getSummary);
router.get('/department-stats', verifyToken, verifyRole(['admin', 'manager']), getSummary);
router.get('/employee-summary', verifyToken, getEmployeeSummary); // Open to all logged in users (logic inside uses req.user)

module.exports = router;
