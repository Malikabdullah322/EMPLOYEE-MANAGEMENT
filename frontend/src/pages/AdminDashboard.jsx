import React from 'react';
import { useAuth } from '../context/AuthContext';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import { Outlet } from 'react-router-dom';

const AdminDashboard = () => {
    const { user } = useAuth(); // We might need this later if we want to pass user info down

    return (
        <div className='flex'>
            <Sidebar />
            <div className='flex-1 ml-64 bg-gray-50 dark:bg-gray-900 h-screen overflow-y-auto transition-colors duration-300'>
                <Navbar />
                <Outlet />
            </div>
        </div>
    );
};

export default AdminDashboard;
