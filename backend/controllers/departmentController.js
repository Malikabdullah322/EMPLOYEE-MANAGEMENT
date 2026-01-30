const { pool } = require('../config/db'); // Database connection use kar rahe hain

// Sab departments lene ke liye function
const getDepartments = async (req, res) => {
    try {
        // Query chala rahe hain jo departments data laayegi
        // Saath hi count karegi ke har department mein kitne employees hain aur average salary kya hai
        const result = await pool.query(`
            SELECT d.*, 
                   COUNT(e.id) as employee_count, 
                   COALESCE(AVG(e.salary), 0) as avg_salary 
            FROM departments d 
            LEFT JOIN employees e ON d.id = e.department_id 
            GROUP BY d.id 
            ORDER BY d.created_at DESC
        `);
        // Data wapis bhej rahe hain success response ke sath
        res.json({ success: true, departments: result.rows });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message }); // Error aane par server error bhej rahe hain
    }
};

// Naya department add karne ke liye function
const addDepartment = async (req, res) => {
    try {
        const { name, description, parent_id } = req.body; // Body se data le rahe hain
        // Database mein insert query chala rahe hain
        const result = await pool.query(
            'INSERT INTO departments (name, description, parent_id) VALUES ($1, $2, $3) RETURNING *',
            [name, description, parent_id || null] // Agar parent_id nahi hai to null store karein
        );
        // Naya bana hua department wapis bhej rahe hain status 201 (Created) ke sath
        res.status(201).json({ success: true, department: result.rows[0] });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message }); // Error handling
    }
};

// Kisi khaas department ki details lene ke liye (ID ke zariye)
const getDepartmentById = async (req, res) => {
    try {
        const { id } = req.params; // URL se ID le rahe hain
        const result = await pool.query('SELECT * FROM departments WHERE id = $1', [id]); // DB se dhoond rahe hain
        if (result.rows.length === 0) { // Agar nahi mila
            return res.status(404).json({ success: false, error: 'Department not found' });
        }
        res.json({ success: true, department: result.rows[0] }); // Mil gaya to wapis bhej rahe hain
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// Department update karne ke liye
const updateDepartment = async (req, res) => {
    try {
        const { id } = req.params; // ID le rahe hain
        const { name, description, parent_id } = req.body; // Naya data le rahe hain

        // Update query chala rahe hain
        const result = await pool.query(
            'UPDATE departments SET name = $1, description = $2, parent_id = $3 WHERE id = $4 RETURNING *',
            [name, description, parent_id || null, id]
        );

        if (result.rows.length === 0) { // Agar record update nahi hua (matlab ID galat thi)
            return res.status(404).json({ success: false, error: 'Department not found' });
        }
        res.json({ success: true, department: result.rows[0] }); // Updated data wapis bhej rahe hain
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// Department delete karne ke liye
const deleteDepartment = async (req, res) => {
    try {
        const { id } = req.params; // ID le rahe hain
        // Delete query chala rahe hain
        const result = await pool.query('DELETE FROM departments WHERE id = $1 RETURNING *', [id]);

        if (result.rows.length === 0) { // Agar kuch delete nahi hua
            return res.status(404).json({ success: false, error: 'Department not found' });
        }
        res.json({ success: true, message: 'Department deleted successfully' }); // Kamyabi ka message
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

module.exports = { getDepartments, addDepartment, getDepartmentById, updateDepartment, deleteDepartment }; // Export kar rahe hain
