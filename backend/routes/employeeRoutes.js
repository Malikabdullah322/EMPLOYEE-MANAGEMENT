const express = require('express');
const { verifyToken, verifyRole } = require('../middleware/authMiddleware');
const {
    addEmployee,
    upload,
    getEmployees,
    getEmployeeById,
    updateEmployee,
    fetchEmployeesByDepId,
    deleteEmployee,
    exportEmployees
} = require('../controllers/employeeController');

const router = express.Router();

router.get('/', verifyToken, getEmployees);
router.post('/', verifyToken, verifyRole(['admin']), upload.single('image'), addEmployee);
router.get('/export', verifyToken, verifyRole(['admin']), exportEmployees); // Must be before /:id to avoid conflict
router.get('/:id', verifyToken, getEmployeeById);
router.put('/:id', verifyToken, verifyRole(['admin']), upload.single('image'), updateEmployee);
router.delete('/:id', verifyToken, verifyRole(['admin']), deleteEmployee);
router.get('/department/:id', verifyToken, fetchEmployeesByDepId);

module.exports = router;
