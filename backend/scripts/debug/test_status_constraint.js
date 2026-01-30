const { pool } = require('../config/db');

const testStatus = async () => {
    try {
        console.log('Testing "inactive" status insertion...');

        // Use a dummy user ID that likely doesn't exist or create one, but for check constraint we can just try INSERT on employees if we have a valid user_id. 
        // Actually we need a valid user_id to insert into employees.
        // Let's just try to INSERT into employees with a fake ID, the Check constraint is checked BEFORE Foreign Key? 
        // Postgres checks constraints usually. But FK might fail first.
        // Safer to try to run the exact query structure but purely for check constraint or just modify the constraint directly if we are sure.

        // Better: Try to create a dummy user and then employee with 'inactive'.

        const client = await pool.connect();
        try {
            await client.query('BEGIN');

            // 1. Create Dummy User
            const newUser = await client.query(
                "INSERT INTO users (name, email, password, role) VALUES ('TestStatus', 'test_status@example.com', 'pass', 'employee') RETURNING id"
            );
            const userId = newUser.rows[0].id;

            // 2. Try to insert employee with 'inactive'
            console.log('Attempting INSERT with status "inactive"...');
            await client.query(
                `INSERT INTO employees (
                    user_id, employee_code, join_date, status
                ) VALUES ($1, 'TEST-STATUS', NOW(), 'inactive')`,
                [userId]
            );

            console.log('Success! "inactive" is allowed.');
            await client.query('ROLLBACK'); // Clean up

        } catch (err) {
            console.error('Caught Expected Error:', err.message);
            await client.query('ROLLBACK');
        } finally {
            client.release();
        }

    } catch (e) {
        console.error('Script Error:', e);
    } finally {
        pool.end();
    }
};

testStatus();
