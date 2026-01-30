const { pool } = require('../config/db');
const dotenv = require('dotenv');
dotenv.config();

const fixMissingEmployees = async () => {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        console.log("Checking for users without employee records...");

        // Find users with role 'employee' or 'manager' who don't have an employee record
        const users = await client.query(`
            SELECT u.id, u.role, u.name 
            FROM users u 
            LEFT JOIN employees e ON u.id = e.user_id 
            WHERE e.id IS NULL AND u.role IN ('employee', 'manager')
        `);

        if (users.rows.length === 0) {
            console.log("No missing employee records found.");
            await client.query('ROLLBACK');
            return;
        }

        console.log(`Found ${users.rows.length} users missing employee records. Fixing...`);

        for (const user of users.rows) {
            const employeeCode = 'EMP-' + Date.now().toString().slice(-6) + Math.floor(Math.random() * 1000);

            console.log(`Creating employee record for ${user.name} (${user.role})...`);
            const newEmp = await client.query(
                `INSERT INTO employees (user_id, employee_code, join_date, status) 
                 VALUES ($1, $2, CURRENT_DATE, 'active') RETURNING id`,
                [user.id, employeeCode]
            );
            const empId = newEmp.rows[0].id;

            // Check/Create Leave Balance
            const balanceCheck = await client.query('SELECT * FROM leave_balances WHERE employee_id = $1', [empId]);
            if (balanceCheck.rows.length === 0) {
                console.log(`Creating leave balance for ${user.name}...`);
                await client.query(`
                    INSERT INTO leave_balances (employee_id, sick_leave, personal_leave, vacation_leave, year)
                    VALUES ($1, 10, 5, 20, EXTRACT(YEAR FROM CURRENT_DATE))
                `, [empId]);
            }
        }

        await client.query('COMMIT');
        console.log("Fix completed successfully.");

    } catch (error) {
        await client.query('ROLLBACK');
        console.error("Fix failed:", error);
    } finally {
        client.release();
        // Close pool to allow script to exit
        // pool.end(); // If pool.end() is available or process.exit()
        process.exit(0);
    }
};

fixMissingEmployees();
