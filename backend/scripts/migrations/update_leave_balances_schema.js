const { pool } = require('../config/db');

const updateSchema = async () => {
    try {
        console.log("Updating leave_balances schema...");

        // Check if year column exists
        const yearCheck = await pool.query("SELECT column_name FROM information_schema.columns WHERE table_name='leave_balances' AND column_name='year'");
        if (yearCheck.rows.length === 0) {
            await pool.query("ALTER TABLE leave_balances ADD COLUMN year INTEGER NOT NULL DEFAULT EXTRACT(YEAR FROM CURRENT_DATE)");
            console.log("Added 'year' column.");
        }

        // Rename columns if needed or just add aliases handling in controller
        // Current: sick_leave, casual_leave, earned_leave
        // Requested: sick_leave, vacation_leave, personal_leave
        // Mapping: earned_leave -> vacation_leave, casual_leave -> personal_leave

        const vacationCheck = await pool.query("SELECT column_name FROM information_schema.columns WHERE table_name='leave_balances' AND column_name='vacation_leave'");
        if (vacationCheck.rows.length === 0) {
            // Check if earned_leave exists to rename
            const earnedCheck = await pool.query("SELECT column_name FROM information_schema.columns WHERE table_name='leave_balances' AND column_name='earned_leave'");
            if (earnedCheck.rows.length > 0) {
                await pool.query("ALTER TABLE leave_balances RENAME COLUMN earned_leave TO vacation_leave");
                console.log("Renamed earned_leave to vacation_leave");
            } else {
                await pool.query("ALTER TABLE leave_balances ADD COLUMN vacation_leave INTEGER DEFAULT 20");
                console.log("Added vacation_leave");
            }
        }

        const personalCheck = await pool.query("SELECT column_name FROM information_schema.columns WHERE table_name='leave_balances' AND column_name='personal_leave'");
        if (personalCheck.rows.length === 0) {
            // Check if casual_leave exists to rename
            const casualCheck = await pool.query("SELECT column_name FROM information_schema.columns WHERE table_name='leave_balances' AND column_name='casual_leave'");
            if (casualCheck.rows.length > 0) {
                await pool.query("ALTER TABLE leave_balances RENAME COLUMN casual_leave TO personal_leave");
                console.log("Renamed casual_leave to personal_leave");
            } else {
                await pool.query("ALTER TABLE leave_balances ADD COLUMN personal_leave INTEGER DEFAULT 5");
                console.log("Added personal_leave");
            }
        }

        // Add unique constraint
        // Need to drop existing constraint if exists? Or just add
        try {
            await pool.query("ALTER TABLE leave_balances ADD CONSTRAINT unique_emp_year UNIQUE (employee_id, year)");
            console.log("Added unique constraint");
        } catch (e) {
            console.log("Constraint might already exist: " + e.message);
        }

        console.log("Schema update completed.");
        process.exit(0);
    } catch (error) {
        console.error("Error updating schema:", error);
        process.exit(1);
    }
};

updateSchema();
