import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { BASE_URL } from '../../utils/config';
import { Search, Plus, Filter, Download, MoreHorizontal, Edit, Trash2 } from 'lucide-react';

const EmployeeList = () => {
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(false);
    const [departments, setDepartments] = useState([]);
    const [query, setQuery] = useState('');
    const [selectedDep, setSelectedDep] = useState('');
    const [selectedStatus, setSelectedStatus] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(0);
    const { user } = useAuth();

    useEffect(() => {
        const fetchDepartments = async () => {
            try {
                const token = sessionStorage.getItem('token');
                const response = await axios.get(`${BASE_URL}/api/departments`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                if (response.data.success) {
                    setDepartments(response.data.departments);
                }
            } catch (error) {
                console.error("Error fetching departments", error);
            }
        };
        fetchDepartments();
    }, []);

    const fetchEmployees = async () => {
        setLoading(true);
        try {
            const token = sessionStorage.getItem('token');
            const response = await axios.get(`${BASE_URL}/api/employees`, {
                headers: { Authorization: `Bearer ${token}` },
                params: { query, departmentId: selectedDep, status: selectedStatus, page: currentPage, limit: 10 }
            });
            if (response.data.success) {
                setEmployees(response.data.employees);
                setTotalPages(Math.ceil(response.data.total / 10));
            }
        } catch (error) {
            console.error("Error fetching employees", error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Are you sure you want to delete this employee?")) {
            try {
                const token = sessionStorage.getItem('token');
                const response = await axios.delete(`${BASE_URL}/api/employees/${id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                if (response.data.success) {
                    fetchEmployees();
                } else {
                    alert(response.data.error || "Failed to delete employee");
                }
            } catch (error) {
                console.error("Error deleting employee:", error);
                alert("An error occurred while deleting the employee");
            }
        }
    };

    const handleExport = async () => {
        try {
            const token = sessionStorage.getItem('token');
            const response = await axios.get(`${BASE_URL}/api/employees/export`, {
                headers: { Authorization: `Bearer ${token}` },
                responseType: 'blob'
            });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'employees.csv');
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error) {
            console.error("Error exporting employees", error);
            alert("Failed to export employees");
        }
    };

    useEffect(() => {
        fetchEmployees();
    }, [query, selectedDep, selectedStatus, currentPage]);

    return (
        <div className="p-6 bg-gray-50 min-h-screen">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h3 className="text-2xl font-bold text-gray-800">Employees</h3>
                    <p className="text-gray-500 text-sm">Manage your team members and their information</p>
                </div>
                <div className="flex items-center gap-2">
                    <div className="relative">
                        <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
                        <input
                            type="text"
                            placeholder="Search employees..."
                            className="pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 w-64"
                            onChange={(e) => setQuery(e.target.value)}
                        />
                    </div>
                </div>
            </div>

            {/* Filters and Actions Bar */}
            <div className="bg-white p-4 rounded-lg shadow-sm mb-6 flex justify-between items-center">
                <div className="flex gap-4">
                    <select
                        className="px-4 py-2 border border-gray-200 rounded-lg text-gray-600 focus:outline-none"
                        onChange={(e) => setSelectedDep(e.target.value)}
                        value={selectedDep}
                    >
                        <option value="">All Departments</option>
                        {departments.map(dep => (
                            <option key={dep.id} value={dep.id}>{dep.name}</option>
                        ))}
                    </select>
                    <select
                        className="px-4 py-2 border border-gray-200 rounded-lg text-gray-600 focus:outline-none"
                        onChange={(e) => setSelectedStatus(e.target.value)}
                        value={selectedStatus}
                    >
                        <option value="">All Status</option>
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                    </select>
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={handleExport}
                        className="p-2 border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50"
                    >
                        <Download size={20} />
                    </button>
                    {user.role === 'admin' && (
                        <Link to="/admin-dashboard/employees/add" className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                            <Plus size={20} />
                            Add Employee
                        </Link>
                    )}
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-lg shadow-sm overflow-hidden">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-gray-50 border-b border-gray-100">
                        <tr>
                            <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Employee</th>
                            <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Department</th>
                            <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Position</th>
                            <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Status</th>
                            <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Join Date</th>
                            <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {loading ? (
                            <tr><td colSpan="6" className="text-center py-6">Loading...</td></tr>
                        ) : (
                            employees.map((emp) => (
                                <tr key={emp.id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-6 py-4 flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold overflow-hidden">
                                            {emp.avatar ? (
                                                <img src={`${BASE_URL}/uploads/${emp.avatar}`} alt="" className="w-full h-full object-cover" />
                                            ) : (
                                                emp.name.charAt(0)
                                            )}
                                        </div>
                                        <div>
                                            <p className="font-medium text-gray-800">{emp.name}</p>
                                            <p className="text-sm text-gray-500">{emp.email || 'user@company.com'}</p>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-gray-600">{emp.department_name}</td>
                                    <td className="px-6 py-4 text-gray-600">{emp.position || 'Employee'}</td>
                                    <td className="px-6 py-4">
                                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${(emp.status === 'active' || !emp.status)
                                            ? 'bg-green-100 text-green-700'
                                            : 'bg-yellow-100 text-yellow-700'
                                            }`}>
                                            {emp.status || 'Active'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-gray-600">
                                        {new Date(emp.join_date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        {user.role === 'admin' && (
                                            <div className="flex gap-3 justify-end">
                                                <Link
                                                    to={`/admin-dashboard/employees/edit/${emp.id}`}
                                                    className="text-blue-500 hover:text-blue-700 transition-colors"
                                                >
                                                    <Edit size={20} />
                                                </Link>
                                                <button
                                                    onClick={() => handleDelete(emp.id)}
                                                    className="text-red-500 hover:text-red-700 transition-colors"
                                                >
                                                    <Trash2 size={20} />
                                                </button>
                                            </div>
                                        )}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
                <div className="px-6 py-4 border-t border-gray-100 flex justify-between items-center bg-gray-50">
                    <span className="text-sm text-gray-500">Showing {employees.length} employees (Page {currentPage} of {totalPages})</span>
                    <div className="flex gap-2">
                        <button
                            className="px-3 py-1 border border-gray-200 rounded bg-white text-sm text-gray-600 disabled:opacity-50 hover:bg-gray-50"
                            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                            disabled={currentPage === 1}
                        >
                            Previous
                        </button>
                        <button
                            className="px-3 py-1 border border-gray-200 rounded bg-white text-sm text-gray-600 disabled:opacity-50 hover:bg-gray-50"
                            onClick={() => setCurrentPage(prev => (prev < totalPages ? prev + 1 : prev))}
                            disabled={currentPage === totalPages}
                        >
                            Next
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EmployeeList;
