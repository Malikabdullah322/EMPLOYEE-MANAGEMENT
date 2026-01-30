const { pool } = require('../config/db');

const run = async () => {
    try {
        console.log("Updating employees check constraint...");

        // 1. Find the constraint name
        const res = await pool.query(`
            SELECT conname
            FROM pg_constraint
            WHERE conrelid = 'employees'::regclass
            AND contype = 'c'
            AND pg_get_constraintdef(oid) LIKE '%status%';
        `);

        if (res.rows.length > 0) {
            const constraintName = res.rows[0].conname;
            console.log(`Found existing constraint: ${constraintName}`);

            // 2. Drop it
            await pool.query(`ALTER TABLE employees DROP CONSTRAINT "${constraintName}"`);
            console.log("Dropped existing constraint.");
        } else {
            console.log("No existing 'status' constraint found (or already removed).");
        }

        // 3. Add new constraint
        await pool.query(`
            ALTER TABLE employees 
            ADD CONSTRAINT employees_status_check 
            CHECK (status IN ('active', 'on_leave', 'terminated', 'inactive'))
        `);
        console.log("Added new constraint with 'inactive' status.");

    } catch (e) {
        console.error("Error updating database:", e);
    } finally {
        pool.end();
    }
};

run();
