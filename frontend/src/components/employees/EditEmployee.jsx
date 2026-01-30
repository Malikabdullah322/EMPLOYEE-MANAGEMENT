import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { BASE_URL } from '../../utils/config';

const EditEmployee = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [departments, setDepartments] = useState([]);
    const [employee, setEmployee] = useState({
        name: '',
        maritalStatus: '',
        designation: '',
        salary: 0,
        department: '',
        status: ''
    });
    const [image, setImage] = useState(null); // New state for image
    const [loading, setLoading] = useState(false);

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
                console.error(error);
            }
        };

        const fetchEmployee = async () => {
            setLoading(true);
            try {
                const token = sessionStorage.getItem('token');
                const response = await axios.get(`${BASE_URL}/api/employees/${id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                if (response.data.success) {
                    const emp = response.data.employee;
                    setEmployee({
                        name: emp.name,
                        maritalStatus: 'single',
                        designation: emp.position,
                        salary: emp.salary,
                        department: emp.department_id,
                        status: emp.status || 'active'
                    });
                }
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };

        fetchDepartments();
        fetchEmployee();
    }, [id]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setEmployee({ ...employee, [name]: value });
    };

    const handleImageChange = (e) => {
        setImage(e.target.files[0]);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const formData = new FormData();
        Object.keys(employee).forEach(key => {
            formData.append(key, employee[key]);
        });
        if (image) {
            formData.append('image', image);
        }

        try {
            const token = sessionStorage.getItem('token');
            const response = await axios.put(`${BASE_URL}/api/employees/${id}`, formData, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'multipart/form-data' // Important for file upload
                }
            });
            if (response.data.success) {
                navigate('/admin-dashboard/employees');
            }
        } catch (error) {
            console.error(error);
            alert(error.response?.data?.error || "Failed to update employee");
        }
    };

    if (loading) return <div>Loading...</div>;

    return (
        <div className='max-w-4xl mx-auto mt-10 bg-white p-8 rounded-md shadow-md font-inter'>
            <h3 className='text-2xl font-bold mb-6 font-sans tracking-wide'>Edit Employee</h3>
            <form onSubmit={handleSubmit}>
                <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                    <div>
                        <label className='block text-md font-medium text-gray-700 mb-2'>Name</label>
                        <input type="text" name="name" value={employee.name} onChange={handleChange} required className='w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200' />
                    </div>
                    <div>
                        <label className='block text-md font-medium text-gray-700 mb-2'>Designation</label>
                        <input type="text" name="designation" value={employee.designation} onChange={handleChange} required className='w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200' />
                    </div>
                    <div>
                        <label className='block text-md font-medium text-gray-700 mb-2'>Salary</label>
                        <input type="number" name="salary" value={employee.salary} onChange={handleChange} required className='w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200' />
                    </div>
                    <div>
                        <label className='block text-md font-medium text-gray-700 mb-2'>Department</label>
                        <select name="department" value={employee.department} onChange={handleChange} required className='w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white transition duration-200'>
                            <option value="">Select Department</option>
                            {departments.map((dept) => (
                                <option key={dept.id} value={dept.id}>{dept.name}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className='block text-md font-medium text-gray-700 mb-2'>Status</label>
                        <select name="status" value={employee.status} onChange={handleChange} required className='w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white transition duration-200'>
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                            <option value="on_leave">On Leave</option>
                            <option value="terminated">Terminated</option>
                        </select>
                    </div>
                    {/* Image Upload for Edit */}
                    <div>
                        <label className='block text-md font-medium text-gray-700 mb-2'>Update Image</label>
                        <input type="file" name="image" onChange={handleImageChange} className='w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200' accept="image/*" />
                    </div>
                </div>
                <button type='submit' className='w-full mt-6 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-md transition duration-200'>Update Employee</button>
            </form>
        </div>
    );
};

export default EditEmployee;
