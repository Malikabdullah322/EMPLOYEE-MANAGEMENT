const { pool } = require('../config/db'); // Database pool connection

// Admin Dashboard ki summary lene ke liye
const getSummary = async (req, res) => {
    try {
        // Total Employees count kar rahe hain
        const totalEmployees = await pool.query('SELECT count(*) from employees');
        // Total Departments count kar rahe hain
        const totalDepartments = await pool.query('SELECT count(*) from departments');
        // Total Salary jo deni hai wo sum kar rahe hain
        const totalSalaries = await pool.query('SELECT sum(salary) from employees');
        // Pending leave requests count kar rahe hain
        const leavePending = await pool.query('SELECT count(*) from leave_requests WHERE status = $1', ['pending']);

        // Dashboard ke liye extra data:

        // Har department mein kitne log hain
        const deptDistribution = await pool.query(`
            SELECT d.name, COUNT(e.id) as count 
            FROM departments d 
            LEFT JOIN employees e ON d.id = e.department_id 
            GROUP BY d.name
        `);

        // Recent pending leaves (Top 5)
        const leaveStatus = await pool.query(`
            SELECT e.id, e.employee_code, u.name, u.avatar, l.leave_type, l.start_date, l.end_date, l.status
            FROM leave_requests l
            JOIN employees e ON l.employee_id = e.id
            JOIN users u ON e.user_id = u.id
            WHERE l.status = 'pending'
            ORDER BY l.created_at DESC
            LIMIT 5
        `);

        // Pichle 7 din ki attendance ka graph data
        const weeklyAttendance = await pool.query(`
            SELECT 
                TO_CHAR(date, 'Mon') as name, -- Date se din ka naam nikal rahe hain
                COUNT(CASE WHEN status = 'present' THEN 1 END) as present,
                COUNT(CASE WHEN status = 'late' THEN 1 END) as late,
                COUNT(CASE WHEN status = 'absent' THEN 1 END) as absent
            FROM attendance
            WHERE date >= CURRENT_DATE - INTERVAL '6 days'
            GROUP BY date
            ORDER BY date ASC
        `);

        // Haalia activities (Leaves aur New Joinees)

        // Recent leaves nikal rahe hain (Approved/Rejected)
        const recentLeaves = await pool.query(`
            SELECT 'leave' as type, u.name, l.status as action, CASE WHEN l.approved_at IS NOT NULL THEN l.approved_at ELSE l.created_at END as time, u.avatar
            FROM leave_requests l
            JOIN employees e ON l.employee_id = e.id
            JOIN users u ON e.user_id = u.id
            WHERE l.status != 'pending'
            ORDER BY time DESC
            LIMIT 3
        `);

        // Recent employees jo join hue hain
        const recentEmployees = await pool.query(`
            SELECT 'employee' as type, u.name, 'joined' as action, e.created_at as time, u.avatar
            FROM employees e
            JOIN users u ON e.user_id = u.id
            ORDER BY e.created_at DESC
            LIMIT 3
        `);

        // Leaves ka comparison (Current Month vs Last Month)
        // Is mahine ki total approved leaves
        const currentMonthLeaves = await pool.query(`
            SELECT count(*) FROM leave_requests 
            WHERE status = 'approved' 
            AND EXTRACT(MONTH FROM start_date) = EXTRACT(MONTH FROM CURRENT_DATE)
            AND EXTRACT(YEAR FROM start_date) = EXTRACT(YEAR FROM CURRENT_DATE)
        `);

        // Pichle mahine ki total approved leaves
        const lastMonthLeaves = await pool.query(`
            SELECT count(*) FROM leave_requests 
            WHERE status = 'approved' 
            AND EXTRACT(MONTH FROM start_date) = EXTRACT(MONTH FROM CURRENT_DATE - INTERVAL '1 month')
            AND EXTRACT(YEAR FROM start_date) = EXTRACT(YEAR FROM CURRENT_DATE - INTERVAL '1 month')
        `);

        const totalLeaves = currentMonthLeaves.rows[0].count || 0;
        const totalLeavesLastMonth = lastMonthLeaves.rows[0].count || 0;
        const leaveGrowth = totalLeaves - totalLeavesLastMonth; // Fark nikal rahe hain

        // Dono activities ko mila kar sort kar rahe hain (Latest pehle)
        const activities = [...recentLeaves.rows, ...recentEmployees.rows]
            .sort((a, b) => new Date(b.time) - new Date(a.time))
            .slice(0, 5);

        // Aaj ki attendance summary
        const todayAttendance = await pool.query(`
            SELECT 
                COUNT(CASE WHEN status = 'present' THEN 1 END) as on_time,
                COUNT(*) as total_marked
            FROM attendance
            WHERE date = CURRENT_DATE
        `);

        const onTimeCount = todayAttendance.rows[0].on_time || 0;
        const totalMarked = todayAttendance.rows[0].total_marked || 0;
        const totalEmps = parseInt(totalEmployees.rows[0].count) || 1;
        const attendancePercentage = Math.round((totalMarked / totalEmps) * 100); // Percentage nikal rahe hain

        // Kal ki attendance summary (Growth dikhane ke liye)
        const yesterdayAttendance = await pool.query(`
            SELECT COUNT(CASE WHEN status = 'present' THEN 1 END) as on_time
            FROM attendance
            WHERE date = CURRENT_DATE - INTERVAL '1 day'
        `);

        const yesterdayOnTime = yesterdayAttendance.rows[0].on_time || 0;
        const yesterdayPercentage = Math.round((yesterdayOnTime / totalEmps) * 100);
        const attendanceChange = attendancePercentage - yesterdayPercentage; // Change calculate kar rahe hain

        // Sara data JSON response mein bhej rahe hain
        res.json({
            success: true,
            totalEmployees: totalEmployees.rows[0].count,
            totalDepartments: totalDepartments.rows[0].count,
            totalSalary: totalSalaries.rows[0].sum || 0,
            leavePending: leavePending.rows[0].count || 0,
            departmentStats: deptDistribution.rows,
            leaveSummary: leaveStatus.rows,
            weeklyAttendance: weeklyAttendance.rows,
            recentActivities: activities,
            attendancePercentage,
            attendanceChange,
            totalOnTime: onTimeCount,
            totalLeaves,
            leaveGrowth
        });
    } catch (error) {
        console.error(error); // Error log
        res.status(500).json({ success: false, error: error.message });
    }
};

// Employee Dashboard ki summary lene ke liye
const getEmployeeSummary = async (req, res) => {
    try {
        const { id } = req.user; // Token se User ID le rahe hain
        // Employee details dhoond rahe hain
        const employeeResult = await pool.query('SELECT id, employee_code, department_id FROM employees WHERE user_id = $1', [id]);
        if (employeeResult.rows.length === 0) {
            return res.status(404).json({ success: false, error: "Employee not found" });
        }
        const employee = employeeResult.rows[0];

        // 1. Leave Balance le rahe hain
        const balanceResult = await pool.query('SELECT * FROM leave_balances WHERE employee_id = $1', [employee.id]);
        // Agar balance nahi mila to default
        const leaveBalance = balanceResult.rows.length > 0 ? balanceResult.rows[0] : { sick_leave: 10, vacation_leave: 20, personal_leave: 5 };

        // 2. Is mahine ki attendance stats le rahe hain
        const attendanceResult = await pool.query(`
            SELECT 
                COUNT(*) as total_present,
                COUNT(CASE WHEN status = 'late' THEN 1 END) as total_late
            FROM attendance 
            WHERE employee_id = $1 
            AND EXTRACT(MONTH FROM date) = EXTRACT(MONTH FROM CURRENT_DATE)
         `, [employee.id]);

        const attendance = attendanceResult.rows[0];

        // Response bhej rahe hain
        res.json({
            success: true,
            id: employee.id,
            employee_code: employee.employee_code,
            leaveBalance,
            attendance: {
                present: parseInt(attendance.total_present) || 0,
                late: parseInt(attendance.total_late) || 0,
                // 22 working days maan kar percentage nikal rahe hain
                percentage: Math.round(((parseInt(attendance.total_present) || 0) / 22) * 100)
            }
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, error: "Failed to fetch employee summary" });
    }
}

module.exports = { getSummary, getEmployeeSummary }; // Functions export
