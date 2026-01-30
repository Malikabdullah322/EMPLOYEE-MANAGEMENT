const { pool } = require('../config/db');

const checkData = async () => {
    try {
        console.log("Checking leave_balances table...");
        const result = await pool.query("SELECT * FROM leave_balances");
        console.log(`Total rows: ${result.rows.length}`);
        console.table(result.rows);

        console.log("\nChecking employees table...");
        const empResult = await pool.query("SELECT id, employee_code, user_id FROM employees ORDER BY id DESC LIMIT 5");
        console.table(empResult.rows);

        process.exit(0);
    } catch (error) {
        console.error("Error:", error);
        process.exit(1);
    }
};

checkData();
