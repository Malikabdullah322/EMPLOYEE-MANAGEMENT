import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import AdminDashboard from './pages/AdminDashboard';
import AdminSummary from './components/dashboard/AdminSummary';
import DepartmentList from './components/departments/DepartmentList';
import AddDepartment from './components/departments/AddDepartment';
import EditDepartment from './components/departments/EditDepartment';
import EmployeeList from './components/employees/EmployeeList';
import AddEmployee from './components/employees/AddEmployee';
import EditEmployee from './components/employees/EditEmployee';
import Attendance from './pages/Attendance';
import LeaveList from './components/leaves/LeaveList';
import AddLeave from './components/leaves/AddLeave';
import Settings from './components/Settings';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';

import Register from './pages/Register';
import GithubCallback from './pages/GithubCallback';

const PrivateRoute = ({ children }) => {
    const { user, loading } = useAuth();

    if (loading) {
        return <div>Loading...</div>;
    }

    return user ? children : <Navigate to="/login" />;
};

import EmployeeSummary from './components/dashboard/EmployeeSummary';
import AttendanceReport from './components/attendance/AttendanceReport';


function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <ThemeProvider>
                    <Routes>
                        <Route path="/" element={<Navigate to="/admin-dashboard" />} />
                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<Register />} />
                        <Route path="/auth/github" element={<GithubCallback />} />
                        <Route path="/forgot-password" element={<ForgotPassword />} />
                        <Route path="/reset-password/:token" element={<ResetPassword />} />
                        <Route path="/admin-dashboard" element={
                            <PrivateRoute>
                                <AdminDashboard />
                            </PrivateRoute>
                        }>
                            {/* We need a wrapper component or inline logic to decide which summary to show based on role from context */}
                            {/* Since useAuth is not available directly here outside component, we can use a wrapper */}
                            <Route index element={<SummaryWrapper />} />
                            <Route path="/admin-dashboard/departments" element={<DepartmentList />} />
                            <Route path="/admin-dashboard/departments/add" element={<AddDepartment />} />
                            <Route path="/admin-dashboard/departments/edit/:id" element={<EditDepartment />} />

                            <Route path="/admin-dashboard/employees" element={<EmployeeList />} />
                            <Route path="/admin-dashboard/employees/add" element={<AddEmployee />} />
                            <Route path="/admin-dashboard/employees/edit/:id" element={<EditEmployee />} />

                            <Route path="/admin-dashboard/attendance" element={<Attendance />} />
                            <Route path="/admin-dashboard/attendance/report" element={<AttendanceReport />} />
                            <Route path="/admin-dashboard/leaves" element={<LeaveList />} />
                            <Route path="/admin-dashboard/leaves/add" element={<AddLeave />} />

                            <Route path="/admin-dashboard/setting" element={<Settings />} />
                        </Route>
                    </Routes>
                </ThemeProvider>
            </AuthProvider>
        </BrowserRouter>

    );
}

const SummaryWrapper = () => {
    const { user } = useAuth();
    if (!user) return <div>Loading...</div>;

    if (user.role === 'admin' || user.role === 'manager') {
        return <AdminSummary />;
    }
    return <EmployeeSummary />;
}

export default App;
