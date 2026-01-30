const express = require('express');
const { verifyToken, verifyRole } = require('../middleware/authMiddleware');
const {
    getLeaves,
    addLeave,
    getLeaveDetail,
    updateLeaveStatus,
    updateLeave,
    deleteLeave,
    approveLeave,
    rejectLeave,
    getLeaveBalance,
    getLeaveSummary
} = require('../controllers/leaveController');

const router = express.Router();

router.get('/', verifyToken, getLeaves);
router.post('/', verifyToken, addLeave);
router.get('/my-balance', verifyToken, getLeaveBalance);
router.get('/summary', verifyToken, verifyRole(['admin', 'manager']), getLeaveSummary);
router.get('/:id', verifyToken, getLeaveDetail);
router.put('/:id', verifyToken, updateLeave); // Own update
router.delete('/:id', verifyToken, deleteLeave); // Own delete
router.patch('/:id/approve', verifyToken, verifyRole(['admin', 'manager']), approveLeave);
router.patch('/:id/reject', verifyToken, verifyRole(['admin', 'manager']), rejectLeave);
// Keeping old PUT for compatibility if frontend uses it, or just relying on PATCH now.
// The implementation plan had PUT for status. I'll leave it or replace it. The user requirements asked for PATCH.
// I will keep the old one too for safety or just use PATCH.
router.put('/:id/status', verifyToken, verifyRole(['admin', 'manager']), updateLeaveStatus); // Renaming old PUT to avoid conflict with updateLeave

module.exports = router;
