const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { pool } = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const departmentRoutes = require('./routes/departmentRoutes');
const employeeRoutes = require('./routes/employeeRoutes');
const attendanceRoutes = require('./routes/attendanceRoutes');
const leaveRoutes = require('./routes/leaveRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const fs = require('fs');

dotenv.config();

const app = express();
app.use(cors());
app.use((req, res, next) => {
    const log = `[${new Date().toISOString()}] ${req.method} ${req.url}\n`;
    try { fs.appendFileSync('server_requests.log', log); } catch (e) { }
    console.log(log.trim());
    next();
});

// Security Middleware
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

// Set Security Headers
app.use(helmet());

// Rate Limiting (100 requests per 15 mins)
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 1000, // Increased for development
    message: { success: false, error: 'Too many requests, please try again later.' }
});
app.use(limiter);

// Middleware
// app.use(cors()); // Moved to top
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static('uploads'));

// Test DB Connection
pool.query('SELECT NOW()', (err, res) => {
    if (err) {
        console.error('Database connection error:', err);
    } else {
        console.log('Database connected:', res.rows[0]);
    }
});

// Routes (Placeholder for now)
app.get('/', (req, res) => {
    res.send('Employee Management System API is running');
});



app.use('/api/auth', authRoutes);
app.use('/api/departments', departmentRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/leaves', leaveRoutes);

app.use('/api/dashboard', dashboardRoutes);

const PORT = process.env.PORT || 5000;

if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`Server running on port http://localhost:${PORT}`);
    }); // Restart trigger
}

module.exports = app;
