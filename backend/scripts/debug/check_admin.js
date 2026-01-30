const { pool } = require('../config/db');

const checkAdmin = async () => {
    try {
        console.log('Checking for admin user...');
        const res = await pool.query("SELECT id, email, name, role FROM users WHERE role = 'admin'");

        if (res.rows.length === 0) {
            console.log('No admin user found.');
        } else {
            console.log(`Found ${res.rows.length} admin(s):`);
            res.rows.forEach(u => console.log(`- ID: ${u.id}, Name: ${u.name}, Email: ${u.email}`));
        }
    } catch (e) {
        console.error('Error checking admin:', e);
    } finally {
        pool.end();
    }
};

checkAdmin();

