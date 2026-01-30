const express = require('express');
const { verifyToken, verifyRole } = require('../middleware/authMiddleware');
const {
    checkIn,
    checkOut,
    getAttendance, // Kept getAttendance as it's used later
    getMyAttendance,
    getAttendanceReport
} = require('../controllers/attendanceController');

const router = express.Router();

router.get('/report', verifyToken, verifyRole(['admin', 'manager']), getAttendanceReport);
router.get('/', verifyToken, getAttendance); // Admin/Manager mainly
router.post('/check-in', verifyToken, checkIn);
router.post('/check-out', verifyToken, checkOut);
router.get('/my-attendance', verifyToken, getMyAttendance); // Old
router.get('/my-records', verifyToken, getMyAttendance); // New Alias
router.get('/reports', verifyToken, getAttendance); // Reuse getAttendance logic for reports for now

module.exports = router;
