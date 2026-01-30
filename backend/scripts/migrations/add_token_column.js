const { pool } = require('../config/db');

const addTokenColumn = async () => {
    try {
        console.log('Adding token column to users table...');

        // Check if column exists
        const checkColumn = await pool.query(`
            SELECT column_name 
            FROM information_schema.columns 
            WHERE table_name='users' AND column_name='token';
        `);

        if (checkColumn.rows.length === 0) {
            await pool.query('ALTER TABLE users ADD COLUMN token VARCHAR(255)');
            console.log('Token column added successfully.');
        } else {
            console.log('Token column already exists.');
        }

    } catch (error) {
        console.error('Error adding token column:', error);
    } finally {
        await pool.end();
    }
};

addTokenColumn();
