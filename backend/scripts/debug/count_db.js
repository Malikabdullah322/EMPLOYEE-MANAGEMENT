const { pool } = require('../config/db');

const countData = async () => {
    try {
        const res = await pool.query("SELECT COUNT(*) FROM leave_balances");
        console.log(`LEAVE BALANCES COUNT: ${res.rows[0].count}`);

        const empRes = await pool.query("SELECT COUNT(*) FROM employees");
        console.log(`EMPLOYEES COUNT: ${empRes.rows[0].count}`);

        process.exit(0);
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

countData();
