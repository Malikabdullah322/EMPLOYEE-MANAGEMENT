const { pool } = require('../config/db');

const addPayrollTable = async () => {
    try {
        console.log("Creating payroll table...");
        const query = `
            CREATE TABLE IF NOT EXISTS payroll (
                id SERIAL PRIMARY KEY,
                employee_id INTEGER REFERENCES employees(id) ON DELETE CASCADE,
                month VARCHAR(20) NOT NULL,
                year INTEGER NOT NULL,
                basic_salary DECIMAL(10,2) NOT NULL,
                allowances JSONB DEFAULT '{}',
                deductions JSONB DEFAULT '{}',
                net_salary DECIMAL(10,2) NOT NULL,
                pay_date TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
                status VARCHAR(20) DEFAULT 'paid' CHECK (status IN ('paid', 'pending', 'processed')),
                UNIQUE(employee_id, month, year)
            );
        `;
        await pool.query(query);
        console.log("Payroll table created successfully.");
    } catch (e) {
        console.error("Error creating table:", e);
    } finally {
        pool.end();
    }
};

addPayrollTable();
