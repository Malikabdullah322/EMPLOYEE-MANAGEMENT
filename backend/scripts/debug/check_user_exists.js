const { pool } = require('../config/db');

const checkUser = async () => {
    try {
        const email = 'amir@gmail.com';
        console.log(`Checking for user: ${email}`);
        const res = await pool.query("SELECT * FROM users WHERE email = $1", [email]);

        if (res.rows.length > 0) {
            console.log('User FOUND:', res.rows[0]);
        } else {
            console.log('User NOT found.');
        }
    } catch (e) {
        console.error('Error:', e);
    } finally {
        pool.end();
    }
};

checkUser();
