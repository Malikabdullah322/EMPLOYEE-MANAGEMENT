const { pool } = require('../config/db');

async function checkBalances() {
    try {
        const res = await pool.query(`
            SELECT u.name, lb.* 
            FROM leave_balances lb
            JOIN employees e ON lb.employee_id = e.id
            JOIN users u ON e.user_id = u.id
        `);
        console.table(res.rows);
    } catch (err) {
        console.error('Error querying balances:', err);
    } finally {
        pool.end();
    }
}

checkBalances();
