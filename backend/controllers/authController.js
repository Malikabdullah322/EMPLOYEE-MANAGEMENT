const { pool } = require('../config/db'); // Database connection pool import kar rahe hain
const axios = require('axios'); // Axios for making HTTP requests
const bcrypt = require('bcryptjs'); // Password hashing ke liye bcrypt library
const jwt = require('jsonwebtoken'); // JWT token generate karne ke liye library
const nodemailer = require('nodemailer'); // Email bhejne ke liye nodemailer library

const fs = require('fs'); // File handling ke liye file system module

// Login function start ho raha hai
const login = async (req, res) => {
    try {
        const { email, password } = req.body; // Request body se email aur password le rahe hain
        console.log("Login attempt for:", email); // Console pe log kar rahe hain ke kis email se login koshish hui
        // Database se user dhund rahe hain us email ke sath
        const user = await pool.query('SELECT * FROM users WHERE email = $1', [email]);

        // Agar user nahi mila (array ki length 0 hai)
        if (user.rows.length === 0) {
            console.log("User not found in DB"); // Log: user nahi mila
            return res.status(404).json({ success: false, error: 'User not found' }); // Error respond kar rahe hain
        }

        // Password match check kar rahe hain bcrypt ke zariye
        const isMatch = await bcrypt.compare(password, user.rows[0].password);
        console.log("Password match status:", isMatch); // Password match status log kar rahe hain

        // Agar password match nahi hua
        if (!isMatch) {
            return res.status(401).json({ success: false, error: 'Wrong password' }); // Galat password ka error bhej rahe hain
        }

        // JWT token generate kar rahe hain user ID aur role ke sath
        const token = jwt.sign(
            { id: user.rows[0].id, role: user.rows[0].role }, // Payload payload data
            process.env.JWT_SECRET, // Secret key env file se
            { expiresIn: '10d' } // Token 10 din mein expire hoga
        );

        // Kamyabi ka response bhej rahe hain token aur user info ke sath
        res.json({
            success: true, // Success flag true
            token, // Generated token
            user: { // User details object
                id: user.rows[0].id, // User ID
                name: user.rows[0].name, // User ka naam
                role: user.rows[0].role // User ka role
            }
        });

    } catch (error) {
        res.status(500).json({ success: false, error: error.message }); // Server error agar koi masla aye
    }
};

// Verify function: User ko verify karne ke liye
const verify = async (req, res) => {
    try {
        // Request se user ID le kar database se user dhoond rahe hain
        const user = await pool.query('SELECT id, name, role, avatar FROM users WHERE id = $1', [req.user.id]);

        // Agar user nahi mila
        if (user.rows.length === 0) {
            return res.status(404).json({ success: false, error: "User not found" }); // Error bhej rahe hain
        }
        res.json({ success: true, user: user.rows[0] }); // User ka data bhej rahe hain
    } catch (error) {
        res.status(500).json({ success: false, error: error.message }); // Server error handle kar rahe hain
    }
};

// Register function: Naya user ya employee banane ke liye
const register = async (req, res) => {
    const client = await pool.connect(); // Transaction shuru karne ke liye client connect kar rahe hain
    try {
        await client.query('BEGIN'); // Transaction start kar rahe hain
        const { name, email, password, role } = req.body; // Request se details le rahe hain

        // 1. Pehle check kar rahe hain ke user pehle se to nahi hai
        const userExists = await client.query('SELECT * FROM users WHERE email = $1', [email]);
        if (userExists.rows.length > 0) { // Agar user mil gaya
            await client.query('ROLLBACK'); // Transaction wapis le rahe hain (cancel)
            return res.status(400).json({ success: false, error: 'User already exists' }); // Error bhej rahe hain
        }

        // 2. Check kar rahe hain ke agar role admin hai to kya pehle se admin hai?
        if (role === 'admin') {
            const adminExists = await client.query("SELECT * FROM users WHERE role = 'admin'");
            if (adminExists.rows.length > 0) { // Agar admin pehle se hai
                await client.query('ROLLBACK'); // Transaction wapis
                return res.status(400).json({ success: false, error: 'System already has an admin. Only one admin allowed.' }); // Error
            }
        }

        // Password ko encrypt (hash) kar rahe hain security ke liye
        const hashedPassword = await bcrypt.hash(password, 10);

        // 3. User table mein naya user insert kar rahe hain
        const newUser = await client.query(
            'INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4) RETURNING id, name, role',
            [name, email, hashedPassword, role]
        );
        const userId = newUser.rows[0].id; // Naye user ki ID le rahe hain

        // 4. Agar role employee ya manager hai, to employees table mein bhi entry daal rahe hain
        if (role === 'employee' || role === 'manager') {
            const employeeCode = 'EMP-' + Date.now().toString().slice(-6); // Unique employee code generate kar rahe hain

            // Employees table mein data insert kar rahe hain
            const newEmployee = await client.query(
                `INSERT INTO employees (user_id, employee_code, join_date, status) 
                 VALUES ($1, $2, CURRENT_DATE, 'active') RETURNING id`,
                [userId, employeeCode]
            );
            const employeeId = newEmployee.rows[0].id; // Naye employee ki ID

            // Leave balances bhi initialize kar rahe hain (default chuttiyan)
            await client.query(`
                INSERT INTO leave_balances (employee_id, sick_leave, personal_leave, vacation_leave, year)
                VALUES ($1, 10, 5, 20, EXTRACT(YEAR FROM CURRENT_DATE))
            `, [employeeId]);
        }

        await client.query('COMMIT'); // Transaction pakka apply kar rahe hain
        res.status(201).json({ success: true, user: newUser.rows[0] }); // Success response bhej rahe hain

    } catch (error) {
        await client.query('ROLLBACK'); // Koi masla aya to sab changes wapis le rahe hain
        console.error("Register Error:", error); // Error log kar rahe hain
        // Error ko file mein bhi save kar rahe hain debugging ke liye
        try {
            fs.appendFileSync('register_error.log', `[${new Date().toISOString()}] Error: ${error.message}\nStack: ${error.stack}\n---\n`);
        } catch (e) { console.error("Could not write to log", e); }

        res.status(500).json({ success: false, error: error.message }); // Error response
    } finally {
        client.release(); // Client connection ko wapis pool mein bhej rahe hain
    }
};

// Change Password Function
const changePassword = async (req, res) => {
    try {
        const { oldPassword, newPassword } = req.body; // Request body se purana aur naya password
        const userId = req.user.id; // Logged in user ki ID

        // User ko database se nikal rahe hain
        const user = await pool.query('SELECT * FROM users WHERE id = $1', [userId]);
        // Purana password check kar rahe hain match karta hai ya nahi
        const isMatch = await bcrypt.compare(oldPassword, user.rows[0].password);

        if (!isMatch) { // Agar purana password ghalat hai
            return res.status(401).json({ success: false, error: 'Old password is wrong' }); // Error bhej rahe hain
        }

        // Naye password ko hash kar rahe hain
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        // Database mein password update kar rahe hain
        await pool.query('UPDATE users SET password = $1 WHERE id = $2', [hashedPassword, userId]);

        res.json({ success: true, message: 'Password updated successfully' }); // Kamyabi ka message

    } catch (error) {
        res.status(500).json({ success: false, error: error.message }); // Server error
    }
};

// Logout function
const logout = async (req, res) => {
    // Ye endpoint frontend ko sirf success message bhejta hai, token frontend handle karta hai
    res.json({ success: true, message: 'Logged out successfully' });
};

// Forgot Password function: Reset link bhejne ke liye
const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body; // User se email le rahe hain

        if (!email) return res.status(400).json({ error: "Email is required." }); // Email laazmi hai

        // Check kar rahe hain ke user exist karta hai ya nahi
        const result = await pool.query("SELECT * FROM users WHERE email = $1", [email]);

        if (result.rows.length === 0) return res.status(404).json({ error: "User not found." }); // User nahi mila

        const user = result.rows[0]; // User data mil gaya

        // Temporary token bana rahe hain jo 15 minute mein expire hoga
        const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '15m' });

        // Email bhejne ke liye transporter setup kar rahe hain
        const transporter = nodemailer.createTransport({
            service: 'gmail', // Gmail service use kar rahe hain
            auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS } // Env se credentials le rahe hain
        });

        const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
        const resetLink = `${clientUrl}/reset-password/${token}`; // Reset password ka link bana rahe hain

        // Email bhej rahe hain
        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: email, // Jis ko email bhejni hai
            subject: 'Reset Password', // Email ka subject
            html: `
                <p style="font-family: Arial, sans-serif; font-weight: bold; color: #000;">Click the link below to reset your password:</p>
                <a href="${resetLink}" style="font-family: Arial, sans-serif; display: inline-block; background-color: #3b82f6; color: #ffffff; font-weight: bold; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Reset Password</a>
                <p style="font-family: Arial, sans-serif; color: #666;">Link expires in 15 minutes.</p>
            `
        });

        res.json({ message: "Reset link sent to your email." }); // Kamyabi ka message

    } catch (error) {
        console.error(error); // Error log kar rahe hain
        res.status(500).json({ error: "Error sending email." }); // Error message
    }
};

// Reset Password function: Naya password set karne ke liye
const resetPassword = async (req, res) => {
    try {
        const token = req.params.token || req.body.token; // Token le rahe hain URL ya body se
        const { password } = req.body; // Naya password le rahe hain

        if (!token || !password) {
            return res.status(400).json({ error: "Token and new password are required." }); // Validation error
        }

        let decoded;
        try {
            decoded = jwt.verify(token, process.env.JWT_SECRET); // Token verify kar rahe hain
        } catch (err) {
            return res.status(400).json({ error: "Invalid or expired token." }); // Token galat ya expire hai
        }

        // Naye password ko hash kar rahe hain
        const hashedPassword = await bcrypt.hash(password, 10);

        // Database mein password update kar rahe hain user ID ke hisaab se
        await pool.query("UPDATE users SET password = $1 WHERE id = $2", [hashedPassword, decoded.id]);

        res.json({ message: "Password updated successfully." }); // Kamyabi ka message

    } catch (error) {
        console.error(error); // Error log
        res.status(500).json({ error: "Server error during password reset." }); // Server error
    }
};

// Google Login function
const googleLogin = async (req, res) => {
    try {
        const { token } = req.body;

        // 1. Verify the token by calling Google's API
        const googleUserRes = await axios.get(
            `https://www.googleapis.com/oauth2/v3/userinfo?access_token=${token}`
        );

        const { email, name, sub: googleId, picture } = googleUserRes.data;

        // 2. Check if user exists in your database
        const userResult = await pool.query('SELECT * FROM users WHERE email = $1', [email]);

        let user;

        if (userResult.rows.length > 0) {
            user = userResult.rows[0];
        } else {
            // 3. If not, create a new user
            const client = await pool.connect();
            try {
                await client.query('BEGIN');

                // Random password generation for Google users (security best practice would be to handle this differently, but for now this works)
                const randomPassword = Math.random().toString(36).slice(-8) + Math.random().toString(36).slice(-8);
                const hashedPassword = await bcrypt.hash(randomPassword, 10);

                // Assuming default role is 'employee'
                const role = 'employee';

                const newUser = await client.query(
                    'INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4) RETURNING id, name, role',
                    [name, email, hashedPassword, role]
                );
                user = newUser.rows[0];

                // Create employee record
                const employeeCode = 'EMP-' + Date.now().toString().slice(-6);
                const newEmployee = await client.query(
                    `INSERT INTO employees (user_id, employee_code, join_date, status) 
                     VALUES ($1, $2, CURRENT_DATE, 'active') RETURNING id`,
                    [user.id, employeeCode]
                );
                const employeeId = newEmployee.rows[0].id;

                // Initialize leave balances
                await client.query(`
                    INSERT INTO leave_balances (employee_id, sick_leave, personal_leave, vacation_leave, year)
                    VALUES ($1, 10, 5, 20, EXTRACT(YEAR FROM CURRENT_DATE))
                `, [employeeId]);

                await client.query('COMMIT');
            } catch (err) {
                await client.query('ROLLBACK');
                throw err;
            } finally {
                client.release();
            }
        }

        // 4. Generate your App's JWT Token
        const appToken = jwt.sign(
            { id: user.id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        res.status(200).json({
            success: true,
            token: appToken,
            user: {
                id: user.id,
                name: user.name,
                role: user.role
            }
        });

    } catch (error) {
        console.error("Google Backend Error:", error);
        res.status(500).json({ success: false, error: "Google login failed" });
    }
};



// GitHub Login Function
const githubLogin = async (req, res) => {
    try {
        const { code } = req.body;

        // 1. Exchange code for token
        const tokenRes = await axios.post(`https://github.com/login/oauth/access_token`, {
            client_id: process.env.GITHUB_CLIENT_ID,
            client_secret: process.env.GITHUB_CLIENT_SECRET,
            code
        }, { headers: { Accept: 'application/json' } });

        const { access_token } = tokenRes.data;

        if (!access_token) {
            return res.status(400).json({ success: false, error: "Failed to get access token from GitHub" });
        }

        // 2. Get User Info
        const userRes = await axios.get('https://api.github.com/user', {
            headers: { Authorization: `Bearer ${access_token}` }
        });

        // 3. Get User Email
        const emailRes = await axios.get('https://api.github.com/user/emails', {
            headers: { Authorization: `Bearer ${access_token}` }
        });

        const email = emailRes.data.find(e => e.primary).email;
        const { name, id: githubId, avatar_url } = userRes.data;

        // 4. DB Check/Create Logic
        const userResult = await pool.query('SELECT * FROM users WHERE email = $1', [email]);

        let user;

        if (userResult.rows.length > 0) {
            user = userResult.rows[0];
        } else {
            // Create New User
            const client = await pool.connect();
            try {
                await client.query('BEGIN');

                const randomPassword = Math.random().toString(36).slice(-8) + Math.random().toString(36).slice(-8);
                const hashedPassword = await bcrypt.hash(randomPassword, 10);
                const role = 'employee';

                const newUser = await client.query(
                    'INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4) RETURNING id, name, role',
                    [name || "Github User", email, hashedPassword, role]
                );
                user = newUser.rows[0];

                const employeeCode = 'EMP-' + Date.now().toString().slice(-6);
                const newEmployee = await client.query(
                    `INSERT INTO employees (user_id, employee_code, join_date, status) 
                      VALUES ($1, $2, CURRENT_DATE, 'active') RETURNING id`,
                    [user.id, employeeCode]
                );
                const employeeId = newEmployee.rows[0].id;

                await client.query(`
                     INSERT INTO leave_balances (employee_id, sick_leave, personal_leave, vacation_leave, year)
                     VALUES ($1, 10, 5, 20, EXTRACT(YEAR FROM CURRENT_DATE))
                 `, [employeeId]);

                await client.query('COMMIT');
            } catch (err) {
                await client.query('ROLLBACK');
                throw err;
            } finally {
                client.release();
            }
        }

        // 5. Generate Token
        const appToken = jwt.sign(
            { id: user.id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        res.status(200).json({
            success: true,
            token: appToken,
            user: { id: user.id, name: user.name, role: user.role }
        });

    } catch (error) {
        console.error("Github Backend Error:", error);
        res.status(500).json({ success: false, error: "Github login failed" });
    }
};

module.exports = { login, verify, register, changePassword, logout, forgotPassword, resetPassword, googleLogin, githubLogin }; // Sab functions export kar rahe hain
