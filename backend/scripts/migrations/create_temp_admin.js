const { pool } = require('../config/db');
const bcrypt = require('bcryptjs');

const createTempAdmin = async () => {
    try {
        const email = 'tempadmin@test.com';
        const password = 'password123';
        const hashedPassword = await bcrypt.hash(password, 10);

        // Check if exists
        const check = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
        if (check.rows.length > 0) {
            console.log("Temp admin already exists.");
            await pool.query("UPDATE users SET password = $1 WHERE email = $2", [hashedPassword, email]); // Reset pass just in case
            return;
        }

        await pool.query(
            "INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4)",
            ['Temp Admin', email, hashedPassword, 'admin']
        );
        console.log("Created temp admin.");
    } catch (e) {
        console.error("Error:", e);
    } finally {
        pool.end();
    }
};

createTempAdmin();
