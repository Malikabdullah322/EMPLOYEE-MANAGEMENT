const { pool } = require('../config/db'); // Database pool connection import
const bcrypt = require('bcryptjs'); // Password hashing ke liye
const path = require('path'); // Path manipulation ke liye
const multer = require('multer'); // File uploading (images) ke liye

// Multer ko configure kar rahe hain file upload ke liye
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/'); // Files 'uploads' folder mein save hongi
    },
    filename: (req, file, cb) => {
        // Unique filename bana rahe hain timestamp add kar ke
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

const upload = multer({ storage }); // Upload middleware tayyar

// Naya employee add karne ka function
const addEmployee = async (req, res) => {
    const client = await pool.connect(); // Transaction ke liye connection le rahe hain
    try {
        await client.query('BEGIN'); // Transaction shuru
        const {
            name,
            email,
            employeeId,
            dob,
            gender,
            maritalStatus,
            designation,
            department,
            salary,
            password,
            role,
            phone,
            address,
            status
        } = req.body; // Form data le rahe hain

        // 1. Pehle user create karenge
        // Check kar rahe hain ke email pehle se exist karti hai ya nahi
        const userExists = await client.query('SELECT * FROM users WHERE email = $1', [email]);
        if (userExists.rows.length > 0) {
            await client.query('ROLLBACK'); // Transaction cancel
            return res.status(400).json({ success: false, error: 'User already exists' });
        }

        // Check kar rahe hain ke admin pehle se to nahi hai
        if (role === 'admin') {
            const adminExists = await client.query("SELECT * FROM users WHERE role = 'admin'");
            if (adminExists.rows.length > 0) {
                await client.query('ROLLBACK');
                return res.status(400).json({ success: false, error: 'System already has an admin. Only one admin allowed.' });
            }
        }

        const hashedPassword = await bcrypt.hash(password, 10); // Password encrypt kar rahe hain
        const image = req.file ? req.file.filename : ''; // Agar image upload hui hai to filename le rahe hain

        // User table mein insert kar rahe hain
        const newUser = await client.query(
            'INSERT INTO users (name, email, password, role, avatar) VALUES ($1, $2, $3, $4, $5) RETURNING id',
            [name, email, hashedPassword, role, image]
        );

        const userId = newUser.rows[0].id; // Naye user ki ID

        // 2. Ab Employee Record create kar rahe hain
        const newEmployee = await client.query(
            `INSERT INTO employees (
                user_id, employee_code, department_id, position, salary, join_date, phone, address, status
            ) VALUES ($1, $2, $3, $4, $5, NOW(), $6, $7, $8) RETURNING id`,
            [userId, employeeId, department === '' ? null : department, designation, salary, phone, address, status]
        );

        const empId = newEmployee.rows[0].id;
        console.log(`Creating leave balance for new employee ID: ${empId} (Year: ${new Date().getFullYear()})`);

        // 3. Employee ke liye Leave Balance create kar rahe hain
        await client.query(`
            INSERT INTO leave_balances (employee_id, sick_leave, personal_leave, vacation_leave, year)
            VALUES ($1, 10, 5, 20, EXTRACT(YEAR FROM CURRENT_DATE))
        `, [empId]);

        await client.query('COMMIT'); // Transaction complete
        res.status(201).json({ success: true, message: 'Employee created successfully' });

    } catch (error) {
        await client.query('ROLLBACK'); // Error aya to sb wapis
        console.error(error);
        res.status(500).json({ success: false, error: error.message });
    } finally {
        client.release(); // Connection release
    }
};

// Employees ki list lene ke liye with pagination and filtering
const getEmployees = async (req, res) => {
    try {
        let { query, departmentId, page = 1, limit = 10 } = req.query;
        page = parseInt(page);
        limit = parseInt(limit);
        const offset = (page - 1) * limit; // Skip calculation

        // Query bana rahe hain
        let sql = `
            SELECT 
                e.id, e.employee_code, e.position, e.salary, e.join_date, e.status,
                u.name, u.email, u.avatar,
                d.name as department_name
            FROM employees e
            JOIN users u ON e.user_id = u.id
            LEFT JOIN departments d ON e.department_id = d.id
            WHERE 1=1
        `;
        const params = [];

        // Search query add kar rahe hain (name ya code)
        if (query) {
            sql += ` AND (u.name ILIKE $${params.length + 1} OR e.employee_code ILIKE $${params.length + 1})`;
            params.push(`%${query}%`);
        }

        // Department filter add kar rahe hain
        if (departmentId) {
            sql += ` AND e.department_id = $${params.length + 1}`;
            params.push(departmentId);
        }

        // Status filter add kar rahe hain
        if (req.query.status) {
            sql += ` AND e.status = $${params.length + 1}`;
            params.push(req.query.status);
        }

        // Sorting aur Pagination laga rahe hain
        sql += ' ORDER BY e.created_at DESC LIMIT $' + (params.length + 1) + ' OFFSET $' + (params.length + 2);
        params.push(limit, offset);

        const result = await pool.query(sql, params); // Data query execute

        // Total count le rahe hain pagination ke liye
        let countSql = `
            SELECT COUNT(e.id) as total
            FROM employees e
            JOIN users u ON e.user_id = u.id
            WHERE 1=1
        `;
        const countParams = [];
        // Count query mein bhi same filters laga rahe hain
        if (query) {
            countSql += ` AND (u.name ILIKE $${countParams.length + 1} OR e.employee_code ILIKE $${countParams.length + 1})`;
            countParams.push(`%${query}%`);
        }
        if (departmentId) {
            countSql += ` AND e.department_id = $${countParams.length + 1}`;
            countParams.push(departmentId);
        }
        if (req.query.status) {
            countSql += ` AND e.status = $${countParams.length + 1}`;
            countParams.push(req.query.status);
        }

        const countResult = await pool.query(countSql, countParams);
        const total = parseInt(countResult.rows[0].total);

        // Result wapis bhej rahe hain pagination info ke sath
        res.json({ success: true, employees: result.rows, total, page: parseInt(page), limit: parseInt(limit) });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// Single employee data lene ke liye By ID
const getEmployeeById = async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query(`
             SELECT 
                e.id, e.employee_code, e.position, e.salary, e.join_date, e.department_id, e.status,
                u.name, u.email, u.avatar, u.role,
                d.name as department_name
            FROM employees e
            JOIN users u ON e.user_id = u.id
            LEFT JOIN departments d ON e.department_id = d.id
            WHERE e.id = $1
        `, [id]);

        if (result.rows.length === 0) {
            return res.status(404).json({ success: false, error: 'Employee not found' });
        }
        res.json({ success: true, employee: result.rows[0] });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// Employee update karne ke liye
const updateEmployee = async (req, res) => {
    try {
        const { id } = req.params; // Employee ID
        const { name, department, designation, salary, status } = req.body; // Updated fields

        // Pehle employee table update kar rahe hain
        const result = await pool.query(
            'UPDATE employees SET department_id = $1, position = $2, salary = $3, status = $4 WHERE id = $5 RETURNING user_id',
            [department, designation, salary, status, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ success: false, error: 'Employee not found' });
        }

        const userId = result.rows[0].user_id;

        // Phir User table update kar rahe hain (Name aur Avatar)
        if (req.file) { // Agar nayi image ayi hai
            const image = req.file.filename;
            await pool.query('UPDATE users SET name = $1, avatar = $2 WHERE id = $3', [name, image, userId]);
        } else {
            await pool.query('UPDATE users SET name = $1 WHERE id = $2', [name, userId]);
        }

        res.json({ success: true, message: 'Employee updated successfully' });

    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// Department ke hisaab se employee lane ke liye
const fetchEmployeesByDepId = async (req, res) => {
    const { id } = req.params; // Department ID
    try {
        const result = await pool.query(`
            SELECT 
                e.id, e.employee_code, e.position, e.salary, e.join_date, e.status,
                u.name, u.email, u.avatar
            FROM employees e
            JOIN users u ON e.user_id = u.id
            WHERE e.department_id = $1
        `, [id]);
        res.json({ success: true, employees: result.rows });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
}


// Employee delete karne ke liye
const deleteEmployee = async (req, res) => {
    try {
        const { id } = req.params;
        // Pehle employee record delete kar rahe hain
        const result = await pool.query('DELETE FROM employees WHERE id = $1 RETURNING user_id', [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ success: false, error: 'Employee not found' });
        }
        // Phir uska User record bhi delete kar rahe hain
        await pool.query('DELETE FROM users WHERE id = $1', [result.rows[0].user_id]);
        res.json({ success: true, message: 'Employee deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// CSV Export ke liye simple function
const exportEmployees = async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT 
                e.employee_code, e.position, e.salary, e.join_date,
                u.name, u.email,
                d.name as department_name
            FROM employees e
            JOIN users u ON e.user_id = u.id
            LEFT JOIN departments d ON e.department_id = d.id
        `);

        // CSV string bana rahe hain
        let csv = 'ID,Name,Email,Department,Position,Salary,Join Date\n';
        result.rows.forEach(row => {
            csv += `${row.employee_code},${row.name},${row.email},${row.department_name},${row.position},${row.salary},${row.join_date}\n`;
        });

        // Header set kar rahe hain taake file download ho
        res.header('Content-Type', 'text/csv');
        res.attachment('employees.csv');
        res.send(csv);

    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
}

module.exports = { addEmployee, upload, getEmployees, getEmployeeById, updateEmployee, fetchEmployeesByDepId, deleteEmployee, exportEmployees };
