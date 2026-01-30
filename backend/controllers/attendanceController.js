const { pool } = require('../config/db'); // Database connection use kar rahe hain

// Helper function jo user ID se Employee ID nikalta hai
const getEmployeeId = async (userId) => {
    const result = await pool.query('SELECT id FROM employees WHERE user_id = $1', [userId]);
    return result.rows.length > 0 ? result.rows[0].id : null; // Agar mila to ID wapisi, warna null
};

// Attendance list lene ke liye (Admin ke liye)
const getAttendance = async (req, res) => {
    try {
        const { date, limit, offset } = req.query; // Query params se date aur pagination le rahe hain
        // Query tayyar kar rahe hain jo attendance, employee info aur department layegi
        let query = `
            SELECT a.*, e.employee_code, u.name, d.name as department_name, u.avatar
            FROM attendance a
            JOIN employees e ON a.employee_id = e.id
            JOIN users u ON e.user_id = u.id
            LEFT JOIN departments d ON e.department_id = d.id
        `;
        const params = [];

        if (date) { // Agar koi khaas date mangi gayi hai
            query += ' WHERE a.date = $1';
            params.push(date);
        } else {
            // Default: Taza tareen attendance pehle dikhayein
            query += ' ORDER BY a.date DESC, a.check_in DESC';
        }

        const result = await pool.query(query, params);
        res.json({ success: true, attendance: result.rows }); // Data wapis bhej rahe hain
    } catch (error) {
        res.status(500).json({ success: false, error: error.message }); // Server error
    }
};

// Check In function (Subah ane ki attendance)
const checkIn = async (req, res) => {
    try {
        const userId = req.user.id; // Logged in user ID
        const employeeId = await getEmployeeId(userId); // Employee ID nikal rahe hain

        if (!employeeId) {
            return res.status(404).json({ success: false, error: 'Employee record not found for this user.' }); // Agar employee nahi mila
        }

        const date = new Date().toISOString().split('T')[0]; // Current Date (YYYY-MM-DD)
        const time = new Date().toTimeString().split(' ')[0]; // Current Time (HH:MM:SS)

        // Check kar rahe hain ke aaj pehle hi check-in to nahi kar liya
        const existing = await pool.query('SELECT * FROM attendance WHERE employee_id = $1 AND date = $2', [employeeId, date]);
        if (existing.rows.length > 0) {
            return res.status(400).json({ success: false, error: 'Already checked in today.' }); // Error
        }

        // Late timing ka logic check kar rahe hain
        // 12:15 PM ke baad aye to 'late' tasawwur hoga
        const scheduleTime = "12:15:00";
        const status = time > scheduleTime ? 'late' : 'present';

        // Attendance table mein insert kar rahe hain
        await pool.query(
            'INSERT INTO attendance (employee_id, date, check_in, status) VALUES ($1, $2, $3, $4)',
            [employeeId, date, time, status]
        );

        res.status(201).json({ success: true, message: 'Checked in successfully' }); // Kamyabi ka message

    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// Check Out function (Chutti ke waqt)
const checkOut = async (req, res) => {
    try {
        const userId = req.user.id;
        const employeeId = await getEmployeeId(userId);

        if (!employeeId) {
            return res.status(404).json({ success: false, error: 'Employee record not found.' });
        }

        const date = new Date().toISOString().split('T')[0];
        const time = new Date().toTimeString().split(' ')[0];

        // Aaj ki attendance dhoond kar check_out time update kar rahe hain
        const result = await pool.query(
            'UPDATE attendance SET check_out = $1 WHERE employee_id = $2 AND date = $3 RETURNING *',
            [time, employeeId, date]
        );

        // Agar record nahi mila (matlab subah check-in hi nahi kiya tha)
        if (result.rows.length === 0) {
            return res.status(400).json({ success: false, error: 'You have not checked in today.' });
        }

        res.json({ success: true, message: 'Checked out successfully' });

    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// Apni attendance dekhne ke liye (Employee ke liye)
const getMyAttendance = async (req, res) => {
    try {
        const userId = req.user.id;
        const employeeId = await getEmployeeId(userId);

        if (!employeeId) {
            return res.status(404).json({ success: false, error: 'Employee record not found.' });
        }

        // Sirf us employee ki attendance nikal rahe hain
        const result = await pool.query(`
            SELECT a.*, e.employee_code, u.name, u.avatar
            FROM attendance a
            JOIN employees e ON a.employee_id = e.id
            JOIN users u ON e.user_id = u.id
            WHERE a.employee_id = $1 
            ORDER BY a.date DESC
        `, [employeeId]);
        res.json({ success: true, attendance: result.rows });

    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// Mahana Attendance Report lene ke liye
const getAttendanceReport = async (req, res) => {
    try {
        const { date, limit, offset } = req.query; // Date YYYY-MM format mein honi chahiye

        // Query bana rahe hain jo har employee ki monthly summary degi
        let query = `
            SELECT 
                e.id, 
                e.employee_code, 
                u.name, 
                d.name as department_name, 
                u.avatar,
                COUNT(CASE WHEN a.status = 'present' THEN 1 END) as present,   -- Kitne din present raha
                COUNT(CASE WHEN a.status = 'late' THEN 1 END) as late,         -- Kitne din late aya
                COUNT(CASE WHEN a.status = 'absent' THEN 1 END) as absent,     -- Kitne din absent raha
                COUNT(CASE WHEN a.status = 'half_day' THEN 1 END) as half_day  -- Kitne din half day laga
            FROM employees e
            JOIN users u ON e.user_id = u.id
            LEFT JOIN departments d ON e.department_id = d.id
            LEFT JOIN attendance a ON e.id = a.employee_id 
        `;

        const params = [];

        if (date) { // Agar month specify kiya hai
            const [year, month] = date.split('-'); // Year aur Month alag kar rahe hain
            // Sirf us month ka data filter kar rahe hain
            query += ` AND (EXTRACT(MONTH FROM a.date) = $${params.length + 1} AND EXTRACT(YEAR FROM a.date) = $${params.length + 2})`;
            params.push(month, year);
        }

        // Grouping kar rahe hain employee ke hisaab se
        query += `
            GROUP BY e.id, e.employee_code, u.name, d.name, u.avatar
            ORDER BY u.name ASC
        `;

        // Pagination
        if (limit) {
            query += ` LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
            params.push(limit, offset || 0);
        }

        const result = await pool.query(query, params);
        res.json({ success: true, report: result.rows });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

module.exports = { getAttendance, checkIn, checkOut, getMyAttendance, getAttendanceReport }; // Exports
