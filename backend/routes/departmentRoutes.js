const express = require('express');
const { verifyToken, verifyRole } = require('../middleware/authMiddleware');
const {
    getDepartments,
    addDepartment,
    getDepartmentById,
    updateDepartment,
    deleteDepartment
} = require('../controllers/departmentController');

const router = express.Router();

router.get('/', verifyToken, getDepartments);
router.post('/', verifyToken, verifyRole(['admin']), addDepartment);
router.get('/:id', verifyToken, getDepartmentById);
router.put('/:id', verifyToken, verifyRole(['admin']), updateDepartment);
router.delete('/:id', verifyToken, verifyRole(['admin']), deleteDepartment);

module.exports = router;
