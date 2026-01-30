const { pool } = require('../config/db');

const setupLeaveBalances = async () => {
    try {
        console.log("Checking leave_balances table...");

        // Create table if not exists
        await pool.query(`
            CREATE TABLE IF NOT EXISTS leave_balances (
                id SERIAL PRIMARY KEY,
                employee_id INT REFERENCES employees(id) ON DELETE CASCADE,
                sick_leave INT DEFAULT 10,
                casual_leave INT DEFAULT 10,
                earned_leave INT DEFAULT 15,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
        console.log("Table leave_balances checked/created.");

        // Get all employees
        const employees = await pool.query("SELECT id FROM employees");

        for (const emp of employees.rows) {
            // Check if balance exists
            const balance = await pool.query("SELECT * FROM leave_balances WHERE employee_id = $1", [emp.id]);

            if (balance.rows.length === 0) {
                // Insert default
                await pool.query(`
                    INSERT INTO leave_balances (employee_id, sick_leave, casual_leave, earned_leave)
                    VALUES ($1, 10, 10, 15)
                `, [emp.id]);
                console.log(`Created leave balance for employee ${emp.id}`);
            }
        }

        console.log("Leave balances setup completed.");
        process.exit(0);
    } catch (error) {
        console.error("Error setting up leave balances:", error);
        process.exit(1);
    }
};

setupLeaveBalances();
