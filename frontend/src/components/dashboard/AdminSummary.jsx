import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { BASE_URL } from '../../utils/config';
import { Users, FileText, CheckCircle, Clock } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const AdminSummary = () => {
    const [summary, setSummary] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchSummary = async () => {
            try {
                const token = sessionStorage.getItem('token');
                const response = await axios.get(`${BASE_URL}/api/dashboard/summary`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                if (response.data.success) {
                    setSummary(response.data);
                }
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };
        fetchSummary();
    }, []);

    if (loading) return <div className='p-6'>Loading Dashboard...</div>;
    if (!summary) return <div className='p-6 text-red-500'>Failed to load data</div>;

    // Data for charts
    const weeklyData = summary.weeklyAttendance || [];
    // Ensure count is a number for Recharts
    const departmentData = summary.departmentStats?.map(dep => ({
        ...dep,
        count: parseInt(dep.count)
    })) || [];

    const COLORS = ['#0D9488', '#F59E0B', '#EF4444', '#3B82F6', '#6366F1'];

    return (
        <div className='p-6 bg-gray-50 min-h-screen'>
            <h3 className='text-3xl font-bold mb-2 text-gray-800'>Dashboard Overview</h3>
            <p className='text-gray-500 mb-8'>Welcome back! Here's what's happening today.</p>

            {/* Top Cards */}
            <div className='grid grid-cols-1 md:grid-cols-4 gap-6 mb-8'>
                <DashboardCard
                    icon={<Users />}
                    title="Total Employees"
                    value={summary.totalEmployees}
                    subtitle="+2 from last month"
                    color="bg-teal-600"
                    bgColor="bg-teal-50"
                    textColor="text-teal-600"
                />
                <DashboardCard
                    icon={<CheckCircle />}
                    title="Attendance"
                    value={summary.attendancePercentage + "%"}
                    subtitle={`${summary.attendanceChange >= 0 ? "+" : ""}${summary.attendanceChange}% from yesterday`}
                    color="bg-green-600"
                    bgColor="bg-green-50"
                    textColor="text-green-600"
                />
                <DashboardCard
                    icon={<FileText />}
                    title="Leaves (Monthly)"
                    value={summary.totalLeaves || 0}
                    subtitle={`${(summary.leaveGrowth || 0) >= 0 ? "+" : ""}${summary.leaveGrowth || 0} from last month`}
                    color="bg-yellow-600"
                    bgColor="bg-yellow-50"
                    textColor="text-yellow-600"
                />
                <DashboardCard
                    icon={<Clock />}
                    title="On Time"
                    value={summary.totalOnTime}
                    subtitle="-2 Late Arrivals"
                    color="bg-blue-600"
                    bgColor="bg-blue-50"
                    textColor="text-blue-600"
                />
            </div>

            {/* Charts Section */}
            <div className='grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8'>
                <div className='lg:col-span-2 bg-white p-6 rounded-lg shadow-sm border border-gray-100'>
                    <h4 className='text-xl font-bold mb-4 text-gray-800'>Weekly Attendance</h4>
                    <div className='h-80'>
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={weeklyData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                                <YAxis axisLine={false} tickLine={false} />
                                <Tooltip cursor={{ fill: '#f3f4f6' }} />
                                <Legend iconType='circle' />
                                <Bar dataKey="present" fill="#0D9488" name="Present" radius={[4, 4, 0, 0]} barSize={40} />
                                <Bar dataKey="late" fill="#F59E0B" name="Late" radius={[4, 4, 0, 0]} barSize={40} />
                                <Bar dataKey="absent" fill="#EF4444" name="Absent" radius={[4, 4, 0, 0]} barSize={40} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className='bg-white p-6 rounded-lg shadow-sm border border-gray-100'>
                    <h4 className='text-xl font-bold mb-4 text-gray-800'>Detailed Report</h4>
                    <div className='h-64 flex justify-center'>
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={departmentData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={80}
                                    fill="#8884d8"
                                    paddingAngle={5}
                                    dataKey="count"
                                >
                                    {summary.departmentStats?.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                    <div className='mt-4 space-y-2'>
                        {summary.departmentStats?.map((entry, index) => (
                            <div key={index} className='flex justify-between items-center text-sm'>
                                <div className='flex items-center gap-2'>
                                    <div className='w-3 h-3 rounded-full' style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                                    <span className='text-gray-600'>{entry.name}</span>
                                </div>
                                <span className='font-semibold text-gray-800'>{entry.count}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Bottom Lists */}
            <div className='grid grid-cols-1 md:grid-cols-2 gap-8'>
                {/* Pending Leaves */}
                <div className='bg-white p-6 rounded-lg shadow-sm border border-gray-100'>
                    <div className='flex justify-between items-center mb-6'>
                        <h4 className='text-xl font-bold text-gray-800'>Pending Leave Requests</h4>
                        <span className='px-3 py-1 bg-teal-50 text-teal-600 rounded-full text-xs font-semibold'>{summary.leaveSummary?.length || 0} pending</span>
                    </div>

                    <div className='space-y-4'>
                        {summary.leaveSummary && summary.leaveSummary.length > 0 ? (
                            summary.leaveSummary.map((leave) => (
                                <div key={leave.id} className='flex items-center justify-between p-4 border border-gray-100 rounded-lg hover:border-gray-200 transition-colors'>
                                    <div className='flex items-center gap-4'>
                                        <img
                                            src={`${BASE_URL}/uploads/${leave.avatar}`}
                                            alt={leave.name}
                                            className='w-10 h-10 rounded-full object-cover'
                                        />
                                        <div>
                                            <h5 className='font-semibold text-gray-800'>{leave.name}</h5>
                                            <p className='text-xs text-gray-500'>{new Date(leave.start_date).toLocaleDateString()} - {new Date(leave.end_date).toLocaleDateString()} ({leave.leave_type})</p>
                                        </div>
                                    </div>
                                    <div className='flex gap-2'>
                                        <span className={`px-3 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800`}>
                                            {leave.status}
                                        </span>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className='text-gray-500 text-center py-4'>No pending requests</div>
                        )}
                    </div>
                </div>

                {/* Recent Activities (Mocked for visual match) */}
                <div className='bg-white p-6 rounded-lg shadow-sm border border-gray-100'>
                    <h4 className='text-xl font-bold mb-6 text-gray-800'>Recent Activities</h4>
                    <div className='space-y-6 relative'>
                        <div className='absolute left-2.5 top-0 bottom-0 w-0.5 bg-gray-100'></div>

                        {summary.recentActivities && summary.recentActivities.length > 0 ? (
                            summary.recentActivities.map((activity, idx) => (
                                <ActivityItem
                                    key={idx}
                                    icon={activity.type === 'employee' ? <Users className='text-white' size={16} /> : <FileText className='text-white' size={16} />}
                                    bg={activity.type === 'employee' ? "bg-teal-500" : activity.action === 'approved' ? "bg-blue-500" : "bg-yellow-500"}
                                    title={activity.type === 'employee' ? "New Employee Joined" : `Leave ${activity.action}`}
                                    desc={`${activity.name} ${activity.type === 'employee' ? 'has joined the team.' : `has their leave ${activity.action}.`}`}
                                    time={new Date(activity.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                />
                            ))
                        ) : (
                            <div className='text-gray-500 text-center py-4'>No recent activities</div>
                        )}
                    </div>
                </div>
            </div>
        </div>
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

const ActivityItem = ({ icon, bg, title, desc, time }) => (
    <div className='flex gap-4 relative pl-8'>
        <div className={`absolute left-0 w-6 h-6 rounded-full flex items-center justify-center ${bg} ring-4 ring-white`}>
            {icon}
        </div>
        <div>
            <h5 className='text-sm font-semibold text-gray-800'>{title}</h5>
            <p className='text-xs text-gray-500 mt-0.5'>{desc}</p>
            <span className='text-[10px] text-gray-400 mt-1 block'>{time}</span>
        </div>
    </div>
);

export default AdminSummary;
