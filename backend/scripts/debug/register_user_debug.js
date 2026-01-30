const { pool } = require('../config/db');
const bcrypt = require('bcryptjs');

const registerUser = async () => {
    const client = await pool.connect();
    try {
        console.log("Starting debug registration...");
        await client.query('BEGIN');

        const name = "Debug Admin";
        const email = "debug_admin@example.com";
        const password = "password123";
        const role = "admin";

        console.log("Checking if user exists...");
        const userExists = await client.query('SELECT * FROM users WHERE email = $1', [email]);
        if (userExists.rows.length > 0) {
            console.log("User already exists.");
            await client.query('ROLLBACK');
            return;
        }

        console.log("Hashing password...");
        const hashedPassword = await bcrypt.hash(password, 10);

        console.log("Inserting user...");
        const newUser = await client.query(
            'INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4) RETURNING id, name, role',
            [name, email, hashedPassword, role]
        );
        console.log("User inserted:", newUser.rows[0]);

        await client.query('COMMIT');
        console.log("Transaction committed successfully.");

    } catch (error) {
        console.error("Registration failed:", error);
        await client.query('ROLLBACK');
    } finally {
        client.release();
        pool.end();
    }
};

registerUser();
