const { pool } = require('../config/db');

const fix = async () => {
    try {
        console.log('Starting fix script...');

        // 1. Get a default department
        let depRes = await pool.query('SELECT id FROM departments LIMIT 1');
        let depId;
        if (depRes.rows.length === 0) {
            console.log('No departments found. Creating default...');
            const newDep = await pool.query("INSERT INTO departments (name, description) VALUES ('General', 'Default Department') RETURNING id");
            depId = newDep.rows[0].id;
            console.log('Created default department with ID:', depId);
        } else {
            depId = depRes.rows[0].id;
            console.log('Using department ID:', depId);
        }

        // 2. Find users without employee records
        const users = await pool.query(`
            SELECT u.id, u.name, u.role FROM users u
            LEFT JOIN employees e ON u.id = e.user_id
            WHERE e.id IS NULL AND u.role IN ('employee', 'manager')
        `);

        if (users.rows.length === 0) {
            console.log('No missing employee records found.');
        } else {
            console.log(`Found ${users.rows.length} users needing employee records.`);

            // 3. Create employee records
            for (const user of users.rows) {
                const code = 'EMP' + Math.floor(1000 + Math.random() * 9000); // Random 4 digit code

                // Assuming phone and address can be null or empty string, let's use empty string just in case
                // Using a default salary and position
                const position = user.role === 'manager' ? 'Manager' : 'Software Engineer';
                const salary = 50000;

                await pool.query(`
                    INSERT INTO employees (
                        user_id, employee_code, department_id, position, salary, join_date, phone, address, status
                    ) VALUES ($1, $2, $3, $4, $5, NOW(), '', '', 'active')
                `, [user.id, code, depId, position, salary]);

                console.log(`Created employee record for user: ${user.name} (${user.role}) - Code: ${code}`);
            }
        }

        console.log('Fix script completed successfully.');
    } catch (e) {
        console.error('Error running fix script:', e);
    } finally {
        pool.end();
    }
};

fix();
