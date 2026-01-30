const { pool } = require('../config/db');
const bcrypt = require('bcryptjs');

const debugPublicRegister = async () => {
    const client = await pool.connect();
    try {
        console.log('Starting debug public registration...');
        await client.query('BEGIN');

        // Mock Payload from Register.jsx
        const email = 'amir@gmail.com';
        const body = {
            name: 'amir',
            email: email,
            password: 'password123',
            role: 'employee' // default from Register.jsx usually
        };

        console.log('Payload:', body);

        // 1. Check if User Exists
        const userExists = await client.query('SELECT * FROM users WHERE email = $1', [body.email]);
        if (userExists.rows.length > 0) {
            console.log('User already exists (Expected if re-running, but we generate unique email).');
            await client.query('ROLLBACK');
            return;
        }

        const hashedPassword = await bcrypt.hash(body.password, 10);

        // 3. Create User
        console.log('Inserting User...');
        const newUser = await client.query(
            'INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4) RETURNING id, name, role',
            [body.name, body.email, hashedPassword, body.role]
        );
        const userId = newUser.rows[0].id;
        console.log('User created with ID:', userId);

        // 4. If Employee or Manager, Create Employee Record & Leave Balances
        if (body.role === 'employee' || body.role === 'manager') {
            const employeeCode = 'EMP-' + Date.now().toString().slice(-6);
            console.log('Generated Code:', employeeCode);

            // Create Employee
            console.log('Inserting Employee...');
            // Note: authController.register does NOT pass department_id.
            // It uses: VALUES ($1, $2, CURRENT_DATE, 'active')
            const newEmployee = await client.query(
                `INSERT INTO employees (user_id, employee_code, join_date, status) 
                 VALUES ($1, $2, CURRENT_DATE, 'active') RETURNING id`,
                [userId, employeeCode]
            );
            const employeeId = newEmployee.rows[0].id;
            console.log('Employee inserted with ID:', employeeId);

            // Create Leave Balance
            console.log('Inserting Leave Balance...');
            await client.query(`
                INSERT INTO leave_balances (employee_id, sick_leave, personal_leave, vacation_leave, year)
                VALUES ($1, 10, 5, 20, EXTRACT(YEAR FROM CURRENT_DATE))
            `, [employeeId]);
        }

        await client.query('COMMIT');
        console.log('Registration Successful!');

    } catch (error) {
        await client.query('ROLLBACK');
        console.error('Transaction ROLLED BACK.');
        console.error('ERROR:', error);
    } finally {
        client.release();
        pool.end();
    }
};

debugPublicRegister();
