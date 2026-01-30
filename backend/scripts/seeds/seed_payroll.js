const { pool } = require('../config/db');

const seedPayroll = async () => {
    try {
        console.log("Seeding payroll...");
        // Get first employee
        const empRes = await pool.query("SELECT id, salary FROM employees LIMIT 1");
        if (empRes.rows.length === 0) {
            console.log("No employees found to seed payroll.");
            return;
        }
        const emp = empRes.rows[0];

        const month = "December";
        const year = 2025;

        // Check if exists
        const check = await pool.query("SELECT * FROM payroll WHERE employee_id = $1 AND month = $2 AND year = $3", [emp.id, month, year]);
        if (check.rows.length > 0) {
            console.log("Payroll already exists for this employee.");
            return;
        }

        const basic = parseFloat(emp.salary || 50000);
        const allowances = { HRA: 2000, Transport: 1000 };
        const deductions = { Tax: 500 };
        const net = basic + 3000 - 500;

        await pool.query(`
            INSERT INTO payroll (employee_id, month, year, basic_salary, allowances, deductions, net_salary, status)
            VALUES ($1, $2, $3, $4, $5, $6, $7, 'paid')
        `, [emp.id, month, year, basic, allowances, deductions, net]);

        console.log("Seeded payroll record.");

    } catch (e) {
        console.error("Error:", e);
    } finally {
        pool.end();
    }
};

seedPayroll();
