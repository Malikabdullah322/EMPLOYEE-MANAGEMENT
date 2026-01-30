const { pool } = require('../config/db');
const bcrypt = require('bcryptjs');

const registerEmployee = async () => {
    const client = await pool.connect();
    try {
        console.log("Starting debug employee registration...");
        await client.query('BEGIN');

        const name = "Debug Employee";
        const email = "debug_employee@example.com";
        const password = "password123";
        const role = "employee";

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
        const userId = newUser.rows[0].id;
        console.log("User inserted:", newUser.rows[0]);

        if (role === 'employee' || role === 'manager') {
            const employeeCode = 'EMP-' + Date.now().toString().slice(-6);
            console.log("Inserting employee record...");
            const newEmployee = await client.query(
                `INSERT INTO employees (user_id, employee_code, join_date, status) 
                 VALUES ($1, $2, CURRENT_DATE, 'active') RETURNING id`,
                [userId, employeeCode]
            );
            const employeeId = newEmployee.rows[0].id;
            console.log("Employee inserted with ID:", employeeId);

            console.log("Inserting leave balance...");
            await client.query(`
                INSERT INTO leave_balances (employee_id, sick_leave, personal_leave, vacation_leave, year)
                VALUES ($1, 10, 5, 20, EXTRACT(YEAR FROM CURRENT_DATE))
            `, [employeeId]);
            console.log("Leave balance inserted.");
        }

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

registerEmployee();
