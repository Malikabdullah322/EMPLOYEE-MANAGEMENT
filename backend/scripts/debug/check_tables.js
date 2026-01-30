const { pool } = require('../config/db');

const checkTables = async () => {
    try {
        console.log("Checking Database Tables...");
        const res = await pool.query("SELECT table_name FROM information_schema.tables WHERE table_schema='public'");
        const tables = res.rows.map(r => r.table_name);
        console.log("Tables found:", tables);

        const expected = ['users', 'employees', 'departments', 'leaves', 'attendance'];
        const missing = expected.filter(t => !tables.includes(t));

        if (missing.length > 0) {
            console.warn("WARNING: Missing tables:", missing);
        } else {
            console.log("All core tables appear to exist.");
        }
    } catch (e) {
        console.error("Error:", e);
    } finally {
        pool.end();
    }
};

checkTables();
