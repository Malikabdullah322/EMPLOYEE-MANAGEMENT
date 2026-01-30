const { pool } = require('../config/db');

const fixData = async () => {
    try {
        const email = 'employee@gmail.com';
        console.log(`Fixing data for ${email}...`);

        const userRes = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
        if (userRes.rows.length === 0) {
            console.log("User not found.");
            return;
        }
        const user = userRes.rows[0];
        console.log("User ID:", user.id);

        const empRes = await pool.query("SELECT * FROM employees WHERE user_id = $1", [user.id]);
        if (empRes.rows.length > 0) {
            console.log("Employee record already exists. ID:", empRes.rows[0].id);
            return;
        }

        console.log("Creating missing employee record...");
        // Insert dummy employee data
        const newEmp = await pool.query(`
            INSERT INTO employees (user_id, employee_code, department_id, position, join_date, status)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING id
        `, [user.id, 'EMP' + user.id, null, 'Software Engineer', new Date(), 'active']);

        const newEmpId = newEmp.rows[0].id;
        console.log("Created Employee Record. ID:", newEmpId);

        // Optional: Update orphaned leaves?
        // Since we can't link them definitively, we'll leave them or delete them?
        // Let's delete NULL employee_id requests to clean up mess?
        // Or just leave them.

    } catch (e) {
        console.error("Error:", e);
    } finally {
        pool.end();
    }
};

fixData();
