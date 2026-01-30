import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { BASE_URL } from '../../utils/config';
import { Link } from 'react-router-dom';
import { Plus, Check, X, Clock, FileText, Calendar } from 'lucide-react';

const LeaveList = () => {
    const { user } = useAuth();
    const [leaves, setLeaves] = useState([]);
    const [loading, setLoading] = useState(false);
    const [filter, setFilter] = useState('all'); // all, pending, approved, rejected
    const [balances, setBalances] = useState(null);

    const fetchLeaves = async () => {
        setLoading(true);
        try {
            const token = sessionStorage.getItem('token');
            const response = await axios.get(`${BASE_URL}/api/leaves`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (response.data.success) {
                setLeaves(response.data.leaves);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const fetchBalance = async () => {
        try {
            const token = sessionStorage.getItem('token');
            // Logic: Admins fetch 'summary' (usage), Employees fetch 'my-balance' (remaining)
            const endpoint = (user.role === 'admin' || user.role === 'manager')
                ? `${BASE_URL}/api/leaves/summary`
                : `${BASE_URL}/api/leaves/my-balance`;

            const response = await axios.get(endpoint, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (response.data.success) {
                // If admin, data is in 'summary'; if employee, in 'balance'
                setBalances(response.data.summary || response.data.balance);
            }
        } catch (error) {
            console.error("Failed to fetch balance", error);
        }
    };

    useEffect(() => {
        fetchLeaves();
        fetchBalance();
    }, []);

    const handleStatusChange = async (id, status) => {
        try {
            const token = sessionStorage.getItem('token');
            // If we have separate approve/reject endpoints, use them as per updated backend preference
            // Otherwise use existing status update. Let's stick to the simpler status update endpoint or the new ones if robust.
            // The user approved using the generic updateLeaveStatus logic which also handles balances.
            // Let's keep it simple and consistent with what works.
            await axios.put(`${BASE_URL}/api/leaves/${id}/status`, { status }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchLeaves();
            fetchBalance(); // Refresh balance/summary after action
        } catch (error) {
            alert(error.response?.data?.error || "Update failed");
        }
    }

    const filteredLeaves = leaves.filter(leave => {
        if (filter === 'all') return true;
        return leave.status === filter;
    });

    // Helper for Admin (Usage) vs Employee (Remaining)
    // Admin: Shows "Used: X". We don't really have a "Total" limit for the whole company, so maybe just show big number.
    // Employee: Shows "Remaining: X" and "Total: Y"
    const renderSummaryCard = (title, type, color, bg) => {
        const isAdmin = user.role === 'admin' || user.role === 'manager';

        let value = 0;
        let label = "";
        let total = 0; // Only relevant for employees
        let percentage = 0;

        if (balances) {
            if (isAdmin) {
                // Balances object contains TOTAL USED
                // keys: sick, vacation, personal (from getLeaveSummary)
                const key = type === 'casual' ? 'personal' : type; // 'casual' in UI connects to 'personal' in DB
                value = balances[key] || 0;
                label = "Total Days Used";
                // No percentage bar for admins as there's no cap
            } else {
                // Balances object contains REMAINING
                // keys: sick_leave, vacation_leave, personal_leave
                const key = type === 'vacation' ? 'vacation_leave' : type === 'casual' ? 'personal_leave' : `${type}_leave`;
                const remaining = balances[key] !== undefined ? parseInt(balances[key]) : 0;

                // Defaults for total
                total = type === 'sick' ? 10 : type === 'casual' ? 5 : 20;

                value = remaining;
                label = "Days Remaining";
                percentage = (remaining / total) * 100;
            }
        }

        return (
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col justify-between">
                <div className="flex justify-between items-start mb-4">
                    <h4 className="text-lg font-semibold text-gray-700">{title}</h4>
                    <span className={`text-2xl font-bold ${color}`}>{parseFloat(value).toFixed(1).replace(/\.0+$/, '')}</span>
                </div>
                <div>
                    {!isAdmin && (
                        <div className="w-full bg-gray-100 rounded-full h-2 mb-2">
                            <div className={`h-2 rounded-full ${bg}`} style={{ width: `${percentage}%` }}></div>
                        </div>
                    )}
                    <div className="flex justify-between text-xs text-gray-500">
                        <span>{label}</span>
                        {!isAdmin && <span>Total: {total}</span>}
                    </div>
                </div>
            </div>
        )
    };

    return (
        <div className="p-6 bg-gray-50 min-h-screen">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h3 className="text-2xl font-bold text-gray-800">Leave Management</h3>
                    <p className="text-gray-500 text-sm">Submit and manage leave requests</p>
                </div>
                <div className="flex items-center gap-4">
                    {/* Search input could go here */}
                </div>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                {renderSummaryCard("Vacation", "vacation", "text-blue-600", "bg-blue-600")}
                {renderSummaryCard("Sick Leave", "sick", "text-teal-600", "bg-teal-600")}
                {renderSummaryCard("Personal", "casual", "text-yellow-600", "bg-yellow-600")}
                {/* Note: backend returns 'casual', 'sick', 'earned' usually, map accordingly. 'vacation' ~ 'earned' */}
            </div>

            <div className="flex justify-between items-center mb-4">
                {/* Tabs */}
                <div className="flex space-x-1 bg-white p-1 rounded-lg border border-gray-200">
                    {['all', 'pending', 'approved', 'rejected'].map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setFilter(tab)}
                            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${filter === tab
                                ? 'bg-gray-100 text-gray-900 shadow-sm'
                                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                                }`}
                        >
                            {tab.charAt(0).toUpperCase() + tab.slice(1)} {tab === 'all' && 'Requests'}
                        </button>
                    ))}
                </div>

                {(user.role !== 'admin') && (
                    <Link to="/admin-dashboard/leaves/add" className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                        <Plus size={20} />
                        Request Leave
                    </Link>
                )}
            </div>

            {/* Requests List */}
            <div className="space-y-4">
                {filteredLeaves.map((leave) => (
                    <div key={leave.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between hover:border-gray-200 transition-colors">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center text-lg font-bold text-gray-600 overflow-hidden">
                                {leave.avatar ? <img src={`${BASE_URL}/uploads/${leave.avatar}`} className="w-full h-full object-cover" /> : leave.name?.charAt(0)}
                            </div>
                            <div>
                                <h4 className="font-semibold text-gray-800">{leave.name} {leave.employee_code && <span className="text-xs text-gray-400 font-normal">({leave.employee_code})</span>}</h4>
                                <div className="flex items-center gap-3 text-sm text-gray-500 mt-1">
                                    <span className={`px-2 py-0.5 rounded text-xs font-medium border ${leave.leave_type === 'sick' ? 'bg-red-50 text-red-600 border-red-100' :
                                        leave.leave_type === 'vacation' ? 'bg-blue-50 text-blue-600 border-blue-100' :
                                            'bg-gray-50 text-gray-600 border-gray-100'
                                        }`}>
                                        {leave.leave_type}
                                    </span>
                                    <span className="flex items-center gap-1"><Calendar size={14} /> {new Date(leave.start_date).toLocaleDateString()} - {new Date(leave.end_date).toLocaleDateString()}</span>
                                    <span>({leave.days} days)</span>
                                </div>
                                {leave.reason && <p className="text-sm text-gray-400 mt-1 italic">"{leave.reason}"</p>}
                            </div>
                        </div>

                        <div className="flex items-center gap-4">
                            {leave.status === 'pending' ? (
                                <span className="px-3 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 border border-yellow-200">
                                    Pending
                                </span>
                            ) : leave.status === 'approved' ? (
                                <span className="px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 border border-green-200">
                                    Approved
                                </span>
                            ) : (
                                <span className="px-3 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800 border border-red-200">
                                    Rejected
                                </span>
                            )}

                            {(user.role === 'admin' || user.role === 'manager') && leave.status === 'pending' && leave.user_id !== (user._id || user.id) && (
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => handleStatusChange(leave.id, 'approved')}
                                        className="p-2 rounded-full text-green-600 hover:bg-green-50 transition-colors" title="Approve">
                                        <Check size={20} />
                                    </button>
                                    <button
                                        onClick={() => handleStatusChange(leave.id, 'rejected')}
                                        className="p-2 rounded-full text-red-600 hover:bg-red-50 transition-colors" title="Reject">
                                        <X size={20} />
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                ))}

                {filteredLeaves.length === 0 && (
                    <div className="text-center py-10 text-gray-400">
                        No leave requests found.
                    </div>
                )}
            </div>
        </div>
    );
};

export default LeaveList;
