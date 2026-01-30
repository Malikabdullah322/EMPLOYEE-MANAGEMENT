const { pool } = require('../config/db');
const bcrypt = require('bcryptjs');

const debugRegistration = async () => {
    const client = await pool.connect();
    try {
        console.log('Starting debug registration...');
        await client.query('BEGIN');

        // Mock Data
        const body = {
            name: 'Debug Employee',
            email: 'debug_emp_' + Date.now() + '@example.com',
            employeeId: 'EMP-DEBUG-' + Date.now(),
            dob: '1990-01-01',
            gender: 'male',
            maritalStatus: 'single',
            designation: 'Developer',
            department: '', // TEST CASE 1: Empty Department?
            salary: '50000',
            password: 'password123',
            role: 'employee',
            phone: '1234567890',
            address: '123 Debug Lane',
            status: 'active' // valid status
        };

        // 0. Get Valid Department (to avoid invalid input syntax if that's the issue)
        // If we leave it empty string, it SHOULD fail if schema expects integer.
        // Let's first try with a VALID department to see if the basic flow works.
        const depRes = await client.query('SELECT id FROM departments LIMIT 1');
        if (depRes.rows.length > 0) {
            body.department = depRes.rows[0].id; // Use valid ID
            console.log('Using valid department ID:', body.department);
        } else {
            console.log('No departments found, skipping department check.');
            // This might cause failure if foreign key constraint exists or int type required
            // But let's proceed to see.
            // If departments table empty, we probably can't add employee if column is integer
        }

        console.log('Mock Body:', JSON.stringify(body, null, 2));

        // 1. Create User
        console.log('Inserting User...');
        const hashedPassword = await bcrypt.hash(body.password, 10);
        const newUser = await client.query(
            'INSERT INTO users (name, email, password, role, avatar) VALUES ($1, $2, $3, $4, $5) RETURNING id',
            [body.name, body.email, hashedPassword, body.role, '']
        );
        const userId = newUser.rows[0].id;
        console.log('User created with ID:', userId);

        // 2. Create Employee
        console.log('Inserting Employee...');
        const newEmployee = await client.query(
            `INSERT INTO employees (
                user_id, employee_code, department_id, position, salary, join_date, phone, address, status
            ) VALUES ($1, $2, $3, $4, $5, NOW(), $6, $7, $8) RETURNING id`,
            [userId, body.employeeId, body.department === '' ? null : body.department, body.designation, body.salary, body.phone, body.address, body.status]
        );
        const empId = newEmployee.rows[0].id;
        console.log('Employee created with ID:', empId);

        // 3. Create Leave Balance
        console.log('Inserting Leave Balance...');
        await client.query(`
            INSERT INTO leave_balances (employee_id, sick_leave, personal_leave, vacation_leave, year)
            VALUES ($1, 10, 5, 20, EXTRACT(YEAR FROM CURRENT_DATE))
        `, [empId]);

        await client.query('COMMIT');
        console.log('Transaction COMMITTED. Registration successful.');

    } catch (error) {
        await client.query('ROLLBACK');
        console.error('Transaction ROLLED BACK.');
        console.error('ERROR:', error);
    } finally {
        client.release();
        pool.end();
    }
};

debugRegistration();
