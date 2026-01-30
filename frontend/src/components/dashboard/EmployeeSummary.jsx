import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { BASE_URL } from '../../utils/config';
import { User, FileText, CheckCircle, Clock } from 'lucide-react';
import axios from 'axios';

const EmployeeSummary = () => {
    const { user } = useAuth();
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const token = sessionStorage.getItem('token');
                const response = await axios.get(`${BASE_URL}/api/dashboard/employee-summary`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                if (response.data.success) {
                    setStats(response.data);
                }
            } catch (error) {
                console.error("Failed to fetch dashboard stats", error);
            } finally {
                setLoading(false);
            }
        }
        fetchStats();
    }, []);

    if (loading) return <div className='p-6'>Loading...</div>

    return (
        <div className='p-6 bg-gray-50 min-h-screen'>
            <div className="mb-6">
                <h3 className='text-3xl font-bold text-gray-800'>Welcome Back, {user.name}</h3>
                <p className='text-gray-500'>Here's your daily overview.</p>
            </div>

            <div className='grid grid-cols-1 md:grid-cols-3 gap-6 mb-8'>
                <DashboardCard
                    icon={<User />}
                    title="My Profile"
                    value="Active"
                    subtitle={`ID: ${stats?.employee_code || 'N/A'}`}
                    color="bg-teal-600"
                    bgColor="bg-teal-50"
                    textColor="text-teal-600"
                />
                <DashboardCard
                    icon={<CheckCircle />}
                    title="Attendance"
                    value={`${stats?.attendance?.percentage || 0}%`}
                    subtitle={`Present: ${stats?.attendance?.present || 0} Days`}
                    color="bg-green-600"
                    bgColor="bg-green-50"
                    textColor="text-green-600"
                />
            </div>

            <div className="mb-6">
                <h4 className='text-xl font-bold text-gray-800 mb-4'>Leave Management</h4>
                <div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
                    <LeaveCard
                        title="Vacation"
                        remaining={stats?.leaveBalance?.vacation_leave || 0}
                        total={20}
                        color="bg-blue-600"
                        textColor="text-blue-600"
                    />
                    <LeaveCard
                        title="Sick Leave"
                        remaining={stats?.leaveBalance?.sick_leave || 0}
                        total={10}
                        color="bg-teal-600"
                        textColor="text-teal-600"
                    />
                    <LeaveCard
                        title="Personal"
                        remaining={stats?.leaveBalance?.personal_leave || 0}
                        total={5}
                        color="bg-yellow-600"
                        textColor="text-yellow-600"
                    />
                </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
                <h4 className='text-xl font-bold mb-4 text-gray-800'>Notifications</h4>
                <div className="text-gray-500 text-sm">
                    {/* Mock notification for now */}
                    <div className="flex items-center gap-3 py-2 border-b border-gray-50">
                        <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                        <p>Don't forget to mark your attendance daily by 12:15 AM.</p>
                    </div>
                </div>
            </div>
        </div >
    );
};

const DashboardCard = ({ icon, title, value, subtitle, color, bgColor, textColor }) => (
    <div className='bg-white p-6 rounded-lg shadow-sm border border-gray-100 flex items-start justify-between hover:shadow-md transition-shadow'>
        <div>
            <h4 className='text-gray-500 text-sm font-medium mb-1'>{title}</h4>
            <h3 className='text-3xl font-bold text-gray-800 mb-2'>{value}</h3>
            <p className={`text-xs ${textColor} bg-opacity-10 rounded`}>{subtitle}</p>
        </div>
        <div className={`p-3 rounded-xl ${bgColor} ${textColor}`}>
            {React.cloneElement(icon, { size: 24 })}
        </div>
    </div>
);

const LeaveCard = ({ title, remaining, total, color, textColor }) => {
    const percentage = Math.min((remaining / total) * 100, 100);
    return (
        <div className='bg-white p-6 rounded-lg shadow-sm border border-gray-100 transition-shadow hover:shadow-md'>
            <div className="flex justify-between items-center mb-2">
                <h4 className='text-gray-800 font-semibold'>{title}</h4>
                <span className={`text-xl font-bold ${textColor}`}>{remaining}</span>
            </div>

            <div className="w-full bg-gray-100 rounded-full h-2.5 mb-2">
                <div
                    className={`h-2.5 rounded-full ${color}`}
                    style={{ width: `${percentage}%` }}
                ></div>
            </div>

            <div className="flex justify-between text-xs text-gray-500">
                <span>Days Remaining</span>
                <span>Total: {total}</span>
            </div>
        </div>
    );
};

export default EmployeeSummary;
