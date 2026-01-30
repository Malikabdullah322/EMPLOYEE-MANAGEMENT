const { pool } = require('../config/db');

const listEmployees = async () => {
    try {
        const res = await pool.query(`
            SELECT u.email, u.role, u.name, e.id as employee_id 
            FROM users u 
            JOIN employees e ON u.id = e.user_id 
            LIMIT 5
        `);
        console.table(res.rows);
        process.exit(0);
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

listEmployees();
