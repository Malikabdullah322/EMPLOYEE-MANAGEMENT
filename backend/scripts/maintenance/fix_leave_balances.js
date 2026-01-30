const { pool } = require('../config/db');

const fixBalances = async () => {
    try {
        console.log('Starting leave balance fix script...');

        // 1. Get all employees
        const employees = await pool.query('SELECT id, employee_code FROM employees');
        console.log(`Found ${employees.rows.length} employees.`);

        for (const emp of employees.rows) {
            // 2. Check if balance exists
            const balanceCheck = await pool.query('SELECT id FROM leave_balances WHERE employee_id = $1', [emp.id]);

            if (balanceCheck.rows.length === 0) {
                console.log(`Missing balance for ${emp.employee_code}. Creating...`);
                // 3. Insert default balance
                await pool.query(`
                    INSERT INTO leave_balances (employee_id, sick_leave, vacation_leave, personal_leave, year)
                    VALUES ($1, 10, 20, 5, EXTRACT(YEAR FROM CURRENT_DATE))
                `, [emp.id]);
            } else {
                console.log(`Balance exists for ${emp.employee_code}. Skipping.`);
            }
        }

        console.log('Leave balance fix script completed.');
    } catch (e) {
        console.error('Error running script:', e);
    } finally {
        pool.end();
    }
};

fixBalances();
