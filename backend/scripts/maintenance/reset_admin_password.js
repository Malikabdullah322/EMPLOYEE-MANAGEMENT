const { pool } = require('../config/db');
const bcrypt = require('bcryptjs');

const resetPassword = async () => {
    try {
        const email = 'ma8644933@gmail.com';
        const newPassword = 'malik';
        console.log(`Setting up admin: ${email} with password: ${newPassword}`);

        const hashedPassword = await bcrypt.hash(newPassword, 10);

        // Check if user exists
        const checkRes = await pool.query("SELECT * FROM users WHERE email = $1", [email]);

        if (checkRes.rows.length > 0) {
            // Update existing
            await pool.query("UPDATE users SET password = $1, role = 'admin' WHERE email = $2", [hashedPassword, email]);
            console.log(`Updated existing user ${email} to Admin with new password.`);
        } else {
            // Create new
            await pool.query(
                "INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, 'admin')",
                ['Malik Admin', email, hashedPassword]
            );
            console.log(`Created NEW Admin user: ${email}`);
        }

    } catch (e) {
        console.error('Error setting up admin:', e);
    } finally {
        pool.end();
    }
};

resetPassword();
