const { pool } = require('../config/db');

const updateConstraint = async () => {
    try {
        console.log('Updating employees table constraint...');
        const client = await pool.connect();
        try {
            await client.query('BEGIN');

            // Drop old constraint
            await client.query('ALTER TABLE employees DROP CONSTRAINT IF EXISTS employees_status_check');

            // Add new constraint including 'inactive'
            await client.query(`
                ALTER TABLE employees 
                ADD CONSTRAINT employees_status_check 
                CHECK (status IN ('active', 'inactive', 'on_leave', 'terminated'))
            `);

            await client.query('COMMIT');
            console.log('Constraint updated successfully.');
        } catch (err) {
            await client.query('ROLLBACK');
            console.error('Error updating constraint:', err.message);
        } finally {
            client.release();
        }
    } catch (e) {
        console.error('Script Error:', e);
    } finally {
        pool.end();
    }
};

updateConstraint();
