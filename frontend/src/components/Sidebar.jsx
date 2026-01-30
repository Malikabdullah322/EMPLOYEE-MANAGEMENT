import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, Building2, CalendarCheck, FileText, Settings as SettingsIcon, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { BASE_URL } from '../utils/config';
import { useNavigate } from 'react-router-dom';

const Sidebar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="bg-gray-900 text-white h-screen fixed left-0 top-0 bottom-0 w-64 flex flex-col font-inter transition-all duration-300 z-50">
            <div className="h-16 flex items-center px-8 border-b border-gray-800">
                <div className="flex items-center gap-2">
                    <div className="bg-blue-600 p-1.5 rounded-lg">
                        <Users size={20} className="text-white" />
                    </div>
                    <div>
                        <h3 className="text-xl font-bold font-inter tracking-tight">EMS</h3>
                        <p className="text-[10px] text-gray-400 uppercase tracking-widest">Employee Management</p>
                    </div>
                </div>
            </div>

            <div className="px-4 py-6 flex-1 overflow-y-auto space-y-1">
                <p className="text-xs text-gray-500 px-4 mb-2 uppercase font-semibold tracking-wider">Main Menu</p>

                <NavLink to="/admin-dashboard" end className={({ isActive }) => `${isActive ? "bg-blue-600 text-white shadow-lg shadow-blue-900/50" : "text-gray-400 hover:bg-gray-800 hover:text-white"} flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group`}>
                    <LayoutDashboard size={20} />
                    <span className="font-medium">Dashboard</span>
                </NavLink>

                {(user.role === 'admin' || user.role === 'manager') && (
                    <NavLink to="/admin-dashboard/employees" className={({ isActive }) => `${isActive ? "bg-blue-600 text-white shadow-lg shadow-blue-900/50" : "text-gray-400 hover:bg-gray-800 hover:text-white"} flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group`}>
                        <Users size={20} />
                        <span className="font-medium">Employees</span>
                    </NavLink>
                )}

                {(user.role === 'admin' || user.role === 'manager') && (
                    <NavLink to="/admin-dashboard/departments" className={({ isActive }) => `${isActive ? "bg-blue-600 text-white shadow-lg shadow-blue-900/50" : "text-gray-400 hover:bg-gray-800 hover:text-white"} flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group`}>
                        <Building2 size={20} />
                        <span className="font-medium">Departments</span>
                    </NavLink>
                )}

                <NavLink to="/admin-dashboard/attendance" className={({ isActive }) => `${isActive ? "bg-blue-600 text-white shadow-lg shadow-blue-900/50" : "text-gray-400 hover:bg-gray-800 hover:text-white"} flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group`}>
                    <CalendarCheck size={20} />
                    <span className="font-medium">Attendance</span>
                </NavLink>

                <NavLink to="/admin-dashboard/leaves" className={({ isActive }) => `${isActive ? "bg-blue-600 text-white shadow-lg shadow-blue-900/50" : "text-gray-400 hover:bg-gray-800 hover:text-white"} flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group`}>
                    <FileText size={20} />
                    <span className="font-medium">Leave Requests</span>
                </NavLink>



                {(user.role === 'admin' || user.role === 'manager') && (
                    <NavLink to="/admin-dashboard/attendance/report" className={({ isActive }) => `${isActive ? "bg-blue-600 text-white shadow-lg shadow-blue-900/50" : "text-gray-400 hover:bg-gray-800 hover:text-white"} flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group`}>
                        <FileText size={20} />
                        <span className="font-medium">Reports</span>
                    </NavLink>
                )}
            </div>

            <div className="p-4 border-t border-gray-800 space-y-2">
                <NavLink to="/admin-dashboard/setting" className={({ isActive }) => `${isActive ? "bg-gray-800 text-white" : "text-gray-400 hover:text-white"} flex items-center gap-3 px-4 py-2.5 rounded-lg transition-colors text-sm`}>
                    <SettingsIcon size={18} />
                    <span>Settings</span>
                </NavLink>
                <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-2.5 text-gray-400 hover:text-white hover:bg-red-500/10 hover:text-red-500 rounded-lg transition-all text-sm group">
                    <LogOut size={18} className="group-hover:text-red-500" />
                    <span>Logout</span>
                </button>
            </div>

            {/* User Profile Mini */}
            <div className="p-4 bg-gray-950 flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center text-xs font-bold text-white overflow-hidden">
                    {user && user.avatar ? <img src={`${BASE_URL}/uploads/${user.avatar}`} className="w-full h-full object-cover" /> : user?.name?.charAt(0)}
                </div>
                <div className="overflow-hidden">
                    <p className="text-sm font-medium text-white truncate">{user?.name}</p>
                    <p className="text-xs text-gray-500 truncate capitalize">{user?.role}</p>
                </div>
            </div>
        </div>
    );
};

export default Sidebar;
