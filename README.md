# 🏢 Employee Management System (EMS)

An advanced web application designed to streamline HR processes, including employee management, attendance tracking, leave requests, and payroll/salary management. Built with the powerful **PERN Stack** (PostgreSQL, Express.js, React, Node.js).

---

## 🚀 Key Features

### 👤 User Authentication & Roles
*   **Secure Login/Register**: JWT-based authentication with encrypted passwords (bcrypt).
*   **Role-Based Access**: 
    *   **Admin**: Full access to all modules, settings, and employee data.
    *   **Employee**: View own profile, attendance, leaves, and salary slips.

### 📊 Admin Dashboard
*   Visual overview of company stats using **Recharts**.
*   Real-time metrics for total employees, attendance presence, and automatic leave balance tracking.

### 👥 Employee & Department Management
*   **CRUD Operations**: Add, Edit, Delete, and View employee profiles.
*   **Departments**: Create and manage organizational departments.
*   **Profile Images**: Upload and manage employee photos (via Multer).

### 📅 Attendance & Leaves
*   **Attendance Tracking**: Mark daily attendance (Present, Absent, Late).
*   **Leave Management**: 
    *   Employees can apply for Sick, Casualty, or Paid leaves.
    *   Admins can Approve/Reject requests.
    *   Automated leave balance updates.

### 💰 Payroll & Salary (Integration)
*   **Salary Management**: Manage employee salary structures.
*   **PDF Reports**: Generate salary slips and reports (using PDFKit).

### 🎨 UI/UX
*   **Modern Design**: Built with **Tailwind CSS** for a clean, responsive interface.
*   **Dark Mode**: Fully distinct dark/light themes.
*   **Interactive Components**: Smooth transitions and icons (Lucide React).

---

## � Tech Stack & Packages Explained

Here is a breakdown of the specific packages used and their roles in this project:

### Backend (Server-Side)

| Package | Purpose in EMS |
| :--- | :--- |
| **`express`** | The core framework used to build the REST API and handle server routes. |
| **`pg`** | Node.js client for PostgreSQL. Allows the backend to run SQL queries. |
| **`bcryptjs`** | Security library used to hash (encrypt) passwords before saving them to the database. |
| **`jsonwebtoken`** | Generates "Tokens" (JWT) to verify user identity and keep them logged in securely. |
| **`multer`** | Middleware for handling file uploads (used for Employee Profile Pictures). |
| **`pdfkit`** | Used to generate dynamic PDF documents (e.g., Salary Slips) on the server. |
| **`cors`** | (Cross-Origin Resource Sharing) Allows the React Frontend (Port 5173) to talk to the Node Backend (Port 5000). |
| **`dotenv`** | Loads private configuration variables (like DB passwords) from the `.env` file. |
| **`nodemon`** | *Dev Tool*. Automatically restarts the server whenever you save a code change. |

### Frontend (Client-Side)

| Package | Purpose in EMS |
| :--- | :--- |
| **`react` / `react-dom`** | The library for building the user interface. |
| **`vite`** | The build tool that runs the React app incredibly fast. |
| **`react-router-dom`** | Handles navigation between pages (e.g., going from Dashboard to Attendance) without page reloads. |
| **`axios`** | The HTTP client used to send requests (GET/POST) to the Backend API. |
| **`recharts`** | Library used to draw the charts and graphs on the Admin Dashboard. |
| **`lucide-react`** | Provides the modern, clean icons used throughout the application. |
| **`tailwindcss`** | A utility-first CSS framework for styling the entire application rapidly. |
| **`clsx` / `tailwind-merge`** | Utilities to conditionally join CSS classes (useful for dynamic button styles). |

---

## ⚙️ Installation & Setup Guide

Follow these steps to set up the project locally.

### 1. Prerequisites
 Ensure you have the following installed:
*   [Node.js](https://nodejs.org/) (v16+)
*   [PostgreSQL](https://www.postgresql.org/)

### 2. Clone the Repository
```bash
git clone <repository_url>
cd Employee-Management-System
```

### 3. Database Setup
1.  Open **pgAdmin** or your terminal.
2.  Create a database named `employee_db` (or updated name from your config).
3.  The tables will be automatically created when you start the backend server, thanks to the `config/setupDb.js` script.

### 4. Backend Configuration
1.  Navigate to the backend folder:
    ```bash
    cd backend
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Create a `.env` file in the `backend` root and add your credentials:
    ```env
    PORT=5000
    DB_USER=postgres
    DB_PASSWORD=your_db_password
    DB_HOST=localhost
    DB_NAME=employee_management
    DB_PORT=5432
    JWT_SECRET=your_super_secret_key_change_this
    ```
4.  Start the Server:
    ```bash
    npm start
    # OR for development (auto-restart)
    npm run dev
    ```
    *Server runs on: `http://localhost:5000`*

### 5. Frontend Configuration
1.  Open a new terminal and navigate to the frontend folder:
    ```bash
    cd frontend
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Start the React App:
    ```bash
    npm run dev
    ```
    *App runs on: `http://localhost:5173`*

---

## 📂 Project Structure

```bash
Employee-Management-System/
├── backend/                  # Node.js API Server
│   ├── config/               # DB Connection & Setup
│   ├── controllers/          # Business logic (Auth, Employees, etc.)
│   ├── middleware/           # Auth checks, Image upload handling
│   ├── routes/               # API Endpoints
│   ├── scripts/              # Database helper scripts
│   ├── uploads/              # Storage for Profile Images
│   └── index.js              # Server Entry point
│
└── frontend/                 # React Application
    ├── src/
    │   ├── components/       # Reusable UI (Navbar, Sidebar)
    │   ├── context/          # State Management (AuthContext)
    │   ├── pages/            # Views (Dashboard, Attendance, etc.)
    │   ├── utils/            # Helpers (e.g., Role checks)
    │   └── App.jsx           # Main Router
    └── package.json
```

## 🧩 Default Login Credentials
*(If database was seeded)*
*   **Admin Email**: `admin@example.com`
*   **Password**: `123456`

---

## 🤝 Contributing
1.  Fork the repository.
2.  Create a new branch (`git checkout -b feature-branch`).
3.  Commit your changes.
4.  Push to the branch and open a Pull Request.

---

## 📄 License
This project is licensed under the ISC License.
