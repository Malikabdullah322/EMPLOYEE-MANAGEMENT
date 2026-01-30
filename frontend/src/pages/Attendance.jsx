import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { BASE_URL } from '../utils/config';
import { LogIn, LogOut, Clock, Calendar, ChevronLeft, ChevronRight, Search } from 'lucide-react';

const Attendance = () => {
    const { user } = useAuth();
    const [attendance, setAttendance] = useState([]);
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState(null); // 'checked_in', 'checked_out', or null
    const [currentDate, setCurrentDate] = useState(new Date().toISOString().split('T')[0]);
    const [myRecord, setMyRecord] = useState(null);

    const fetchAttendance = async () => {
        setLoading(true);
        try {
            const token = sessionStorage.getItem('token');
            const endpoint = user.role === 'admin' ?
                `${BASE_URL}/api/attendance` :
                `${BASE_URL}/api/attendance/my-attendance`;

            const response = await axios.get(endpoint, {
                headers: { Authorization: `Bearer ${token}` },
                params: { date: currentDate }
            });

            if (response.data.success) {
                setAttendance(response.data.attendance);

                // Determine my status for today (regardless of selected date view)
                // For this, we might need a separate call or just check if today's record exists in the list (if viewing today)
                // Or assume the backend logic handles "Am I checked in?"
                // For simplicity, let's just use the logic from before but robustly
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    // Separate check for "My Status" to ensure buttons are correct even if viewing past dates
    const fetchMyStatus = async () => {
        try {
            const token = sessionStorage.getItem('token');
            // We need to fetch today's record specifically for status
            // Using my-attendance endpoint without date param (default to recent) or defaulting logic
            const response = await axios.get(`${BASE_URL}/api/attendance/my-attendance`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (response.data.success) {
                // Compare using local date strings to avoid UTC mismatches
                const now = new Date();
                const todayYMD = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

                const todayRecord = response.data.attendance.find(r => {
                    const rDate = new Date(r.date);
                    const rYMD = `${rDate.getFullYear()}-${String(rDate.getMonth() + 1).padStart(2, '0')}-${String(rDate.getDate()).padStart(2, '0')}`;
                    return rYMD === todayYMD;
                });

                setMyRecord(todayRecord || null);
                if (todayRecord) {
                    setStatus(todayRecord.check_out ? 'checked_out' : 'checked_in');
                } else {
                    setStatus(null);
                }
            }
        } catch (error) {
            console.error("Status check failed", error);
        }
    }

    useEffect(() => {
        fetchAttendance();
        fetchMyStatus();
    }, [currentDate]);

    const handleCheckIn = async () => {
        try {
            const token = sessionStorage.getItem('token');
            const response = await axios.post(`${BASE_URL}/api/attendance/check-in`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (response.data.success) {
                alert('Checked In Successfully!');
                fetchMyStatus();
                fetchAttendance();
            }
        } catch (error) {
            alert(error.response?.data?.error || "Check in failed");
        }
    };

    const handleCheckOut = async () => {
        try {
            const token = sessionStorage.getItem('token');
            const response = await axios.post(`${BASE_URL}/api/attendance/check-out`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (response.data.success) {
                alert('Checked Out Successfully!');
                fetchMyStatus();
                fetchAttendance();
            }
        } catch (error) {
            alert(error.response?.data?.error || "Check out failed");
        }
    };

    const [elapsedTime, setElapsedTime] = useState(null);

    useEffect(() => {
        let interval;
        if (status === 'checked_in' && myRecord?.check_in) {
            const startTime = new Date();
            const [h, m, s] = myRecord.check_in.split(':').map(Number);
            startTime.setHours(h, m, s || 0);

            interval = setInterval(() => {
                const now = new Date();
                const diff = now - startTime;

                if (diff >= 0) {
                    const hours = Math.floor(diff / (1000 * 60 * 60));
                    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
                    const seconds = Math.floor((diff % (1000 * 60)) / 1000);
                    setElapsedTime(`${hours}h ${minutes}m ${seconds}s`);
                }
            }, 1000);
        } else {
            setElapsedTime(null);
        }
        return () => clearInterval(interval);
    }, [status, myRecord]);

    const calculateWorkingHours = (checkIn, checkOut) => {
        if (!checkIn || !checkOut) return '-';
        // Assuming HH:MM:SS format
        const [h1, m1] = checkIn.split(':').map(Number);
        const [h2, m2] = checkOut.split(':').map(Number);
        let diff = (h2 * 60 + m2) - (h1 * 60 + m1);
        if (diff < 0) diff += 24 * 60; // handle overnight if needed, though simple system assumes same day
        const hours = Math.floor(diff / 60);
        const mins = diff % 60;
        return `${hours}h ${mins}m`;
    };

    return (
        <div className="p-6 bg-gray-50 min-h-screen">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h3 className="text-2xl font-bold text-gray-800">Attendance</h3>
                    <p className="text-gray-500 text-sm">Track daily attendance and working hours</p>
                </div>
            </div>

            {/* Top Cards - Personal Attendance (Hidden for Admin) */}
            {user.role !== 'admin' && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    {/* Check In Card */}
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col justify-between h-40">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-green-50 text-green-600 rounded-lg">
                                <LogIn size={24} />
                            </div>
                            <span className="text-gray-500 font-medium">Check In</span>
                        </div>
                        <div>
                            <h4 className="text-2xl font-bold text-gray-800 mb-2">
                                {myRecord && myRecord.check_out ? "--:--" : myRecord && myRecord.check_in ? myRecord.check_in.substring(0, 5) : "--:--"}
                            </h4>
                            <button
                                onClick={handleCheckIn}
                                disabled={status === 'checked_in' || status === 'checked_out'}
                                className={`w-full py-2 rounded-lg text-sm font-semibold transition-colors ${status ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-blue-600 text-white hover:bg-blue-700'
                                    }`}
                            >
                                {status === 'checked_in' ? 'Checked In' : status === 'checked_out' ? 'Completed' : 'Check In Now'}
                            </button>
                        </div>
                    </div>

                    {/* Working Hours Card */}
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col justify-between h-40">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-teal-50 text-teal-600 rounded-lg">
                                <Clock size={24} />
                            </div>
                            <span className="text-gray-500 font-medium">Working Hours</span>
                        </div>
                        <div>
                            <h4 className="text-2xl font-bold text-gray-800 mb-2">
                                {myRecord && myRecord.check_out
                                    ? calculateWorkingHours(myRecord.check_in, myRecord.check_out)
                                    : status === 'checked_in' && elapsedTime
                                        ? elapsedTime
                                        : '--:--'}
                            </h4>
                            <div className="w-full bg-gray-100 rounded-full h-2">
                                <div className="bg-teal-500 h-2 rounded-full" style={{ width: '60%' }}></div>
                            </div>
                        </div>
                    </div>

                    {/* Check Out Card */}
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col justify-between h-40">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-red-50 text-red-600 rounded-lg">
                                <LogOut size={24} />
                            </div>
                            <span className="text-gray-500 font-medium">Check Out</span>
                        </div>
                        <div>
                            <h4 className="text-2xl font-bold text-gray-800 mb-2">
                                {myRecord && myRecord.check_out ? myRecord.check_out.substring(0, 5) : "--:--"}
                            </h4>
                            <button
                                onClick={handleCheckOut}
                                disabled={status !== 'checked_in'}
                                className={`w-full py-2 rounded-lg text-sm font-semibold transition-colors ${status !== 'checked_in' ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-red-500 text-white hover:bg-red-600'
                                    }`}
                            >
                                Check Out
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Date Navigation */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-6 flex justify-between items-center">
                <button className="text-gray-400 hover:text-gray-600"><ChevronLeft size={20} /></button>
                <div className="flex items-center gap-2 font-semibold text-gray-700">
                    <Calendar size={18} className="text-blue-600" />
                    <span>{new Date(currentDate).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                </div>
                <button className="text-gray-400 hover:text-gray-600"><ChevronRight size={20} /></button>
            </div>

            {/* Attendance Table */}
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-gray-50 border-b border-gray-100">
                        <tr>
                            <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Employee</th>
                            <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Check In</th>
                            <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Check Out</th>
                            <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Status</th>
                            <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Working Hours</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {loading ? (
                            <tr><td colSpan="5" className="text-center py-6">Loading...</td></tr>
                        ) : attendance.length > 0 ? (
                            attendance.map((record) => (
                                <tr key={record.id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-6 py-4 flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold overflow-hidden">
                                            {record.avatar ? (
                                                <img src={`${BASE_URL}/uploads/${record.avatar}`} alt="" className="w-full h-full object-cover" />
                                            ) : (
                                                record.name.charAt(0)
                                            )}
                                        </div>
                                        <span className="font-medium text-gray-800">{record.name}</span>
                                    </td>
                                    <td className="px-6 py-4 text-gray-600 font-medium">
                                        {record.check_in ? record.check_in.substring(0, 5) : '-'}
                                    </td>
                                    <td className="px-6 py-4 text-gray-600 font-medium">
                                        {record.check_out ? record.check_out.substring(0, 5) : '-'}
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${record.status === 'present' ? 'bg-green-100 text-green-700' :
                                            record.status === 'late' ? 'bg-yellow-100 text-yellow-700' :
                                                'bg-red-100 text-red-700'
                                            }`}>
                                            {record.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-gray-600">
                                        {calculateWorkingHours(record.check_in, record.check_out)}
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr><td colSpan="5" className="text-center py-6 text-gray-500">No attendance records for this date.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default Attendance;
