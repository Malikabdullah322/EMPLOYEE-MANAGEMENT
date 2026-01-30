import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Pencil, Trash2, Plus, Search } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { BASE_URL } from '../../utils/config';

const DepartmentList = () => {
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(false);
    const [filter, setFilter] = useState('');
    const { user } = useAuth();

    const fetchDepartments = async () => {
        setLoading(true);
        try {
            const token = sessionStorage.getItem('token');
            const response = await axios.get(`${BASE_URL}/api/departments`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (response.data.success) {
                setDepartments(response.data.departments);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDepartments();
    }, []);

    const handleDelete = async (id) => {
        if (window.confirm("Are you sure you want to delete this department?")) {
            try {
                const token = sessionStorage.getItem('token');
                await axios.delete(`${BASE_URL}/api/departments/${id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                fetchDepartments();
            } catch (error) {
                alert(error.response.data.error);
            }
        }
    }

    const filteredDepartments = departments.filter(dep =>
        dep.name.toLowerCase().includes(filter.toLowerCase())
    );

    // Helper to build tree
    const buildDepartmentTree = (depts) => {
        const deptMap = {};
        const tree = [];
        depts.forEach(d => {
            deptMap[d.id] = { ...d, children: [] };
        });
        depts.forEach(d => {
            if (d.parent_id && deptMap[d.parent_id]) {
                deptMap[d.parent_id].children.push(deptMap[d.id]);
            } else {
                tree.push(deptMap[d.id]);
            }
        });
        return tree;
    };

    const DepartmentTreeItem = ({ dept, level = 0 }) => (
        <div className="mb-4">
            <div
                className={`bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow flex justify-between items-start`}
                style={{ marginLeft: `${level * 2}rem`, borderLeft: level > 0 ? '4px solid #3b82f6' : '' }}
            >
                <div className="flex-1">
                    <div className="flex justify-between items-start mb-2">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                                <span className="font-bold text-lg">{dept.name.charAt(0).toUpperCase()}</span>
                            </div>
                            <h4 className="text-lg font-bold text-gray-800">{dept.name}</h4>
                        </div>
                        {user.role === 'admin' && (
                            <div className="flex gap-2">
                                <Link to={`/admin-dashboard/departments/edit/${dept.id}`} className="p-1.5 text-gray-400 hover:text-blue-500 hover:bg-blue-50 rounded">
                                    <Pencil size={18} />
                                </Link>
                                <button onClick={() => handleDelete(dept.id)} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded">
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        )}
                    </div>

                    <p className="text-sm text-gray-500 mb-4 ml-12">
                        {dept.description || "No description available for this department."}
                    </p>

                    <div className="flex gap-6 ml-12">
                        <div className="flex items-center text-sm">
                            <span className="text-gray-500 mr-2">Employees:</span>
                            <span className="font-semibold text-gray-800">{dept.employee_count || 0}</span>
                        </div>
                    </div>
                </div>
            </div>
            {dept.children.length > 0 && (
                <div className="mt-4">
                    {dept.children.map(child => (
                        <DepartmentTreeItem key={child.id} dept={child} level={level + 1} />
                    ))}
                </div>
            )}
        </div>
    );

    return (
        <div className="p-6 bg-gray-50 min-h-screen">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h3 className="text-2xl font-bold text-gray-800">Departments</h3>
                    <p className="text-gray-500 text-sm">Manage organizational structure and teams</p>
                </div>
                <div className="flex items-center gap-2">
                    <div className="relative">
                        <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
                        <input
                            type="text"
                            placeholder="Search departments..."
                            className="pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 w-64"
                            onChange={(e) => setFilter(e.target.value)}
                        />
                    </div>
                    {user.role === 'admin' && (
                        <Link to="/admin-dashboard/departments/add" className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                            <Plus size={20} />
                            Add Department
                        </Link>
                    )}
                </div>
            </div>

            {loading ? (
                <div className="text-center py-6">Loading Departments...</div>
            ) : filter ? (
                // Flat Grid View for Search Results
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredDepartments.map((dept) => (
                        <div key={dept.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow">
                            <div className="flex justify-between items-start mb-4">
                                <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                                    <span className="font-bold text-lg">{dept.name.charAt(0).toUpperCase()}</span>
                                </div>
                                {user.role === 'admin' && (
                                    <div className="flex gap-2">
                                        <Link to={`/admin-dashboard/departments/edit/${dept.id}`} className="p-1.5 text-gray-400 hover:text-blue-500 hover:bg-blue-50 rounded">
                                            <Pencil size={18} />
                                        </Link>
                                        <button onClick={() => handleDelete(dept.id)} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded">
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                )}
                            </div>

                            <h4 className="text-lg font-bold text-gray-800 mb-1">{dept.name}</h4>
                            <p className="text-sm text-gray-500 mb-6 h-10 overflow-hidden text-ellipsis line-clamp-2">
                                {dept.description || "No description available for this department."}
                            </p>

                            <div className="space-y-3">
                                <div className="flex justify-between items-center text-sm">
                                    <span className="text-gray-500">Employees</span>
                                    <span className="font-semibold text-gray-800">{dept.employee_count || 0}</span>
                                </div>
                                <div className="flex justify-between items-center text-sm">
                                    <span className="text-gray-500">Avg. Salary</span>
                                    <span className="font-semibold text-green-600">
                                        ${Math.round(dept.avg_salary || 0).toLocaleString()}
                                    </span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                // Hierarchical Tree View
                <div className="max-w-5xl mx-auto">
                    {buildDepartmentTree(departments).map(rootDept => (
                        <DepartmentTreeItem key={rootDept.id} dept={rootDept} />
                    ))}
                    {departments.length === 0 && <p className="text-center text-gray-500">No departments found.</p>}
                </div>
            )}
        </div>
    );
};

export default DepartmentList;
