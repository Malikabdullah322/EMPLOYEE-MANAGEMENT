const { pool } = require('../config/db');

const checkUsers = async () => {
    try {
        console.log("Checking Users Table...");
        const res = await pool.query("SELECT * FROM users");
        console.log("Total users:", res.rowCount);
        console.log("Users:", res.rows);
    } catch (e) {
        console.error("Error checking users:", e);
    } finally {
        pool.end();
    }
};

checkUsers();
