import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { BASE_URL } from '../../utils/config';

const AttendanceReport = () => {
    const [report, setReport] = useState([]);
    const [loading, setLoading] = useState(false);
    const [date, setDate] = useState(new Date().toISOString().slice(0, 7)); // YYYY-MM
    const [limit, setLimit] = useState(20);
    const [offset, setOffset] = useState(0);

    const fetchReport = async () => {
        setLoading(true);
        try {
            const token = sessionStorage.getItem('token');
            const response = await axios.get(`${BASE_URL}/api/attendance/report`, {
                headers: { Authorization: `Bearer ${token}` },
                params: { date, limit, offset }
            });
            if (response.data.success) {
                setReport(response.data.report);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReport();
    }, [date, limit, offset]);

    return (
        <div className="p-6 bg-gray-50 min-h-screen">
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold text-gray-800">Attendance Report</h3>
                <p className="text-gray-500 text-sm">Monthly attendance summary by employee</p>
            </div>
            <div>
                <input
                    type="month"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-700"
                />
            </div>


            {
                loading ? (
                    <div className="flex justify-center items-center py-10">
                        <div className="text-gray-500">Loading Report...</div>
                    </div>
                ) : (
                    <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead className="bg-gray-50 border-b border-gray-100">
                                    <tr>
                                        <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Employee</th>
                                        <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Department</th>
                                        <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase text-center">Present</th>
                                        <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase text-center">Late</th>
                                        <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase text-center">Absent</th>
                                        <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase text-center">Half Day</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {report.length > 0 ? (
                                        report.map((row) => (
                                            <tr key={row.id} className="hover:bg-gray-50 transition-colors">
                                                <td className="px-6 py-4 flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold overflow-hidden text-sm">
                                                        {row.avatar ? (
                                                            <img src={`${BASE_URL}/uploads/${row.avatar}`} alt="" className="w-full h-full object-cover" />
                                                        ) : (
                                                            row.name.charAt(0)
                                                        )}
                                                    </div>
                                                    <span className="font-medium text-gray-800">{row.name}</span>
                                                </td>
                                                <td className="px-6 py-4 text-gray-600">{row.department_name}</td>
                                                <td className="px-6 py-4 text-center">
                                                    <span className="inline-block w-8 py-1 rounded bg-green-100 text-green-700 font-bold text-xs">
                                                        {row.present}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-center">
                                                    <span className="inline-block w-8 py-1 rounded bg-yellow-100 text-yellow-700 font-bold text-xs">
                                                        {row.late}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-center">
                                                    <span className="inline-block w-8 py-1 rounded bg-red-100 text-red-700 font-bold text-xs">
                                                        {row.absent}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-center">
                                                    <span className="inline-block w-8 py-1 rounded bg-blue-100 text-blue-700 font-bold text-xs">
                                                        {row.half_day}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="6" className="text-center py-8 text-gray-500">
                                                No attendance records found for this month.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )
            }
        </div >
    );
};

export default AttendanceReport;
