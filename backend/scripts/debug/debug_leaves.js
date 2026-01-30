const { pool } = require('../config/db');

const debugLeaves = async () => {
    try {
        const email = 'employee@gmail.com';
        console.log(`Checking data for ${email}...`);

        const userRes = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
        if (userRes.rows.length === 0) {
            console.log("User not found.");
            return;
        }
        const user = userRes.rows[0];
        console.log("User:", user);

        const empRes = await pool.query("SELECT * FROM employees WHERE user_id = $1", [user.id]);
        if (empRes.rows.length === 0) {
            console.log("Employee record not found for this user.");
        } else {
            const emp = empRes.rows[0];
            console.log("Employee record:", emp);

            const leavesRes = await pool.query("SELECT * FROM leave_requests WHERE employee_id = $1", [emp.id]);
            console.log(`Found ${leavesRes.rows.length} leave requests for this employee.`);
            console.table(leavesRes.rows);
        }

    } catch (e) {
        console.error("Error:", e);
    } finally {
        pool.end();
    }
};

debugLeaves();
