const { pool } = require('../config/db'); // Database pool connection

// Helper: User ID se Employee ID lene ke liye
const getEmployeeId = async (userId) => {
    // Database se employee dhoond rahe hain jiska user_id match kare
    const result = await pool.query('SELECT id FROM employees WHERE user_id = $1', [userId]);
    return result.rows.length > 0 ? result.rows[0].id : null; // Agar mila to ID return warna null
};

// Leaves ki list lene ke liye
const getLeaves = async (req, res) => {
    try {
        const { role, id } = req.user; // User role aur id le rahe hain
        // Query bana rahe hain
        let query = `
            SELECT l.*, e.employee_code, u.name, d.name as department_name, u.avatar, u.id as user_id
            FROM leave_requests l
            JOIN employees e ON l.employee_id = e.id
            JOIN users u ON e.user_id = u.id
            LEFT JOIN departments d ON e.department_id = d.id
        `;
        const params = [];

        // Agar user employee hai to sirf uski apni leaves dikhayi dengi
        if (role === 'employee') {
            const employeeId = await getEmployeeId(id);
            query += ' WHERE l.employee_id = $1';
            params.push(employeeId);
        }

        query += ' ORDER BY l.created_at DESC'; // Taza tareen pehle

        const result = await pool.query(query, params);
        res.json({ success: true, leaves: result.rows }); // Result bhej rahe hain
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// Leave apply karne ke liye
const addLeave = async (req, res) => {
    try {
        const userId = req.user.id;
        // Admin leave apply nahi kar sakta
        if (req.user.role === 'admin') {
            return res.status(403).json({ success: false, error: 'Admins cannot submit leave requests.' });
        }
        const employeeId = await getEmployeeId(userId); // Employee ID le rahe hain
        const { leaveType, startDate, endDate, reason } = req.body; // Form data

        // Backend Weekend Validation Start
        const start = new Date(startDate);
        const end = new Date(endDate);
        let current = new Date(start);

        // Har din check kar rahe hain ke weekend to nahi
        while (current <= end) {
            const day = current.getDay();
            if (day === 0 || day === 6) { // 0=Sunday, 6=Saturday
                // Agar weekend hai to error bhej rahe hain
                return res.status(400).json({ success: false, error: 'Leave cannot be applied on weekends (Saturday/Sunday).' });
            }
            current.setDate(current.getDate() + 1); // Agle din pe move kar rahe hain
        }
        // Backend Weekend Validation End

        // Din calculate kar rahe hain (difference in milliseconds / milliseconds in a day)
        const days = (end - start) / (1000 * 60 * 60 * 24) + 1;

        // DB mein insert kar rahe hain
        await pool.query(
            `INSERT INTO leave_requests (employee_id, leave_type, start_date, end_date, reason, days) 
             VALUES ($1, $2, $3, $4, $5, $6)`,
            [employeeId, leaveType, startDate, endDate, reason, days]
        );

        res.status(201).json({ success: true, message: 'Leave request submitted successfully' });

    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};



const updateLeaveStatus = async (req, res) => {
    const client = await pool.connect(); // Transaction shuru
    try {
        await client.query('BEGIN');
        const { id } = req.params; // Leave ID
        const { status } = req.body; // Approved or Rejected
        const userId = req.user.id; // Jo approve kar raha hai (Manager/Admin)

        // 1. Leave Request dhoond rahe hain
        const leaveResult = await client.query('SELECT * FROM leave_requests WHERE id = $1', [id]);
        if (leaveResult.rows.length === 0) {
            await client.query('ROLLBACK');
            return res.status(404).json({ success: false, error: 'Leave request not found' });
        }
        const leave = leaveResult.rows[0];

        // 2. Self-Approval rok rahe hain
        // Approver ki employee ID nikal rahe hain
        const empResult = await client.query('SELECT id FROM employees WHERE user_id = $1', [userId]);
        const approverEmployeeId = empResult.rows.length > 0 ? empResult.rows[0].id : null;

        if (approverEmployeeId === leave.employee_id) { // Agar apni hi leave approve karne ki koshish ki
            await client.query('ROLLBACK');
            return res.status(403).json({ success: false, error: 'You cannot approve or reject your own leave request' });
        }

        // 3. Balance Logic handle kar rahe hain
        // SICK LEAVE RULE: Hamesha 1 din deduct hoga chahye duration zyada ho
        const days = leave.leave_type === 'sick' ? 1 : leave.days;
        let column = '';
        if (leave.leave_type === 'sick') column = 'sick_leave';
        else if (leave.leave_type === 'personal') column = 'personal_leave';
        else if (leave.leave_type === 'vacation') column = 'vacation_leave';

        if (status === 'approved') {
            // Balance kaat rahe hain
            if (column) {
                // Ensure kar rahe hain ke balance record exist karta hai
                const balanceCheck = await client.query('SELECT * FROM leave_balances WHERE employee_id = $1', [leave.employee_id]);
                if (balanceCheck.rows.length === 0) {
                    await client.query(`
                        INSERT INTO leave_balances (employee_id, sick_leave, personal_leave, vacation_leave, year)
                        VALUES ($1, 10, 5, 20, EXTRACT(YEAR FROM CURRENT_DATE))
                    `, [leave.employee_id]);
                }

                // Balance update query
                await client.query(
                    `UPDATE leave_balances SET ${column} = ${column} - $1 WHERE employee_id = $2`,
                    [days, leave.employee_id]
                );
            }
        } else if (status === 'rejected') {
            // Agar pehle approve thi aur ab reject hui to balance wapis add kar rahe hain
            if (leave.status === 'approved' && column) {
                await client.query(
                    `UPDATE leave_balances SET ${column} = ${column} + $1 WHERE employee_id = $2`,
                    [days, leave.employee_id]
                );
            }
        }

        // 4. Status Update kar rahe hain
        await client.query(
            'UPDATE leave_requests SET status = $1, approved_by = $2, approved_at = NOW() WHERE id = $3',
            [status, userId, id]
        );

        await client.query('COMMIT'); // Commit transaction
        res.json({ success: true, message: `Leave request ${status}` });

    } catch (error) {
        await client.query('ROLLBACK'); // Error pe rollback
        console.error("Update Status Error:", error);
        res.status(500).json({ success: false, error: error.message });
    } finally {
        client.release();
    }
}

// Single leave ki details lene ke liye
const getLeaveDetail = async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query(`
            SELECT l.*, e.employee_code, u.name, u.avatar, d.name as department_name
            FROM leave_requests l
            JOIN employees e ON l.employee_id = e.id
            JOIN users u ON e.user_id = u.id
            LEFT JOIN departments d ON e.department_id = d.id
            WHERE l.id = $1
        `, [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ success: false, error: 'Leave not found' });
        }
        res.json({ success: true, leave: result.rows[0] });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
}

// Apni pending leave ko update karne ke liye
const updateLeave = async (req, res) => {
    try {
        const { id } = req.params;
        const { leaveType, startDate, endDate, reason } = req.body;
        const userId = req.user.id;

        // Pending leaves hi update ho sakti hain
        await pool.query(`
            UPDATE leave_requests 
            SET leave_type = $1, start_date = $2, end_date = $3, reason = $4 
            WHERE id = $5 AND status = 'pending'
        `, [leaveType, startDate, endDate, reason, id]);

        res.json({ success: true, message: 'Leave updated' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
}

// Pending leave ko delete (cancel) karne ke liye
const deleteLeave = async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query("DELETE FROM leave_requests WHERE id = $1 AND status = 'pending'", [id]);
        if (result.rowCount === 0) { // Agar koi row delete nahi hui
            return res.status(404).json({ success: false, error: 'Leave not found or cannot delete processed leave' });
        }
        res.json({ success: true, message: 'Leave request cancelled' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
}

// Leave Balance lene ke liye
const getLeaveBalance = async (req, res) => {
    try {
        const userId = req.user.id;
        const employeeId = await getEmployeeId(userId);

        // Database se balance check kar rahe hain
        const result = await pool.query('SELECT * FROM leave_balances WHERE employee_id = $1', [employeeId]);

        // Agar balance record nahi mila to default values bhej rahe hain
        const balance = result.rows.length > 0 ? result.rows[0] : {
            sick_leave: 10,
            personal_leave: 5,
            vacation_leave: 20,
            year: new Date().getFullYear()
        };

        res.json({ success: true, balance });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
}

// Helper function (Shayad internal use ke liye)
const updateLeaveStatusRaw = async (id, status, userId, res) => {
    try {
        await pool.query(
            'UPDATE leave_requests SET status = $1, approved_by = $2, approved_at = NOW() WHERE id = $3',
            [status, userId, id]
        );
        res.json({ success: true, message: `Leave ${status}` });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
}

// Approve Leave Function (Duplicate logic of updateLeaveStatus but specifically for Approve)
const approveLeave = async (req, res) => {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        const { id } = req.params;
        const userId = req.user.id;

        // Leave details le rahe hain
        const leaveResult = await client.query('SELECT * FROM leave_requests WHERE id = $1', [id]);
        if (leaveResult.rows.length === 0) {
            await client.query('ROLLBACK');
            return res.status(404).json({ success: false, error: 'Leave request not found' });
        }
        const leave = leaveResult.rows[0];

        // Status update kar rahe hain
        await client.query(
            'UPDATE leave_requests SET status = $1, approved_by = $2, approved_at = NOW() WHERE id = $3',
            ['approved', userId, id]
        );

        // Balance logic
        const days = leave.leave_type === 'sick' ? 1 : leave.days;
        let column = '';
        if (leave.leave_type === 'sick') column = 'sick_leave';
        else if (leave.leave_type === 'personal') column = 'personal_leave';
        else if (leave.leave_type === 'vacation') column = 'vacation_leave';

        if (column) {
            // Balance exist karta hai ye check kar rahe hain
            const balanceCheck = await client.query('SELECT * FROM leave_balances WHERE employee_id = $1', [leave.employee_id]);
            if (balanceCheck.rows.length === 0) {
                await client.query(`
                    INSERT INTO leave_balances (employee_id, sick_leave, personal_leave, vacation_leave, year)
                    VALUES ($1, 10, 5, 20, EXTRACT(YEAR FROM CURRENT_DATE))
                `, [leave.employee_id]);
            }

            // Deduct kar rahe hain
            await client.query(
                `UPDATE leave_balances SET ${column} = ${column} - $1 WHERE employee_id = $2`,
                [days, leave.employee_id]
            );
        }

        await client.query('COMMIT');
        res.json({ success: true, message: 'Leave approved and balance updated' });

    } catch (error) {
        await client.query('ROLLBACK');
        console.error("Approve Error:", error);
        res.status(500).json({ success: false, error: error.message });
    } finally {
        client.release();
    }
}

// Reject Leave Function
const rejectLeave = async (req, res) => {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        const { id } = req.params;
        const userId = req.user.id;

        // Leave request le rahe hain
        const leaveResult = await client.query('SELECT * FROM leave_requests WHERE id = $1', [id]);
        if (leaveResult.rows.length === 0) {
            await client.query('ROLLBACK');
            return res.status(404).json({ success: false, error: 'Leave request not found' });
        }
        const leave = leaveResult.rows[0];

        // Agar pehle approved thi to balance refund kar rahe hain
        if (leave.status === 'approved') {
            const days = leave.leave_type === 'sick' ? 1 : leave.days;
            let column = '';
            if (leave.leave_type === 'sick') column = 'sick_leave';
            else if (leave.leave_type === 'personal') column = 'personal_leave';
            else if (leave.leave_type === 'vacation') column = 'vacation_leave';

            if (column) {
                await client.query(
                    `UPDATE leave_balances SET ${column} = ${column} + $1 WHERE employee_id = $2`,
                    [days, leave.employee_id]
                );
            }
        }

        // Status reject kar rahe hain
        await client.query(
            'UPDATE leave_requests SET status = $1, approved_by = $2, approved_at = NOW() WHERE id = $3',
            ['rejected', userId, id]
        );

        await client.query('COMMIT');
        res.json({ success: true, message: 'Leave rejected' });

    } catch (error) {
        await client.query('ROLLBACK');
        console.error("Reject Error:", error);
        res.status(500).json({ success: false, error: error.message });
    } finally {
        client.release();
    }
}

// Admin Summary ke liye (Total days used)
const getLeaveSummary = async (req, res) => {
    try {
        // Query chala kar sum nikal rahe hain har type ka
        const result = await pool.query(`
            SELECT 
                SUM(CASE WHEN leave_type = 'sick' THEN days ELSE 0 END) as sick,
                SUM(CASE WHEN leave_type = 'vacation' THEN days ELSE 0 END) as vacation,
                SUM(CASE WHEN leave_type = 'personal' THEN days ELSE 0 END) as personal
            FROM leave_requests 
            WHERE status = 'approved'
        `);

        // Agar result kali hai to 0 bhej rahe hain
        const summary = result.rows[0] || { sick: 0, vacation: 0, personal: 0 };
        res.json({ success: true, summary });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
}

module.exports = { getLeaves, addLeave, getLeaveDetail, updateLeaveStatus, updateLeave, deleteLeave, approveLeave, rejectLeave, getLeaveBalance, getLeaveSummary };
