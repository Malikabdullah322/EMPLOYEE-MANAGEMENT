const { pool } = require('../config/db');
const bcrypt = require('bcryptjs');

const seedAdmin = async () => {
    try {
        const password = 'admin';
        const hashedPassword = await bcrypt.hash(password, 10);

        // Check if admin exists
        const check = await pool.query("SELECT * FROM users WHERE email = 'admin@example.com'");
        if (check.rows.length > 0) {
            console.log('Admin user already exists.');
        } else {
            await pool.query(
                "INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, 'admin')",
                ['Admin User', 'admin@example.com', hashedPassword]
            );
            console.log('Admin user created. Email: admin@example.com, Password: admin');
        }
        process.exit();
    } catch (error) {
        console.error('Seeding failed:', error);
        process.exit(1);
    }
};

seedAdmin();
