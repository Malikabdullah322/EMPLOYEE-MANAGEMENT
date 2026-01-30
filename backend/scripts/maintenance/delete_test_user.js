const { pool } = require('../config/db');

const deleteUser = async () => {
    try {
        console.log('Deleting user amir@gmail.com...');
        await pool.query("DELETE FROM users WHERE email = 'amir@gmail.com'");
        console.log('User deleted.');
    } catch (e) {
        console.error('Error:', e);
    } finally {
        pool.end();
    }
};

deleteUser();
