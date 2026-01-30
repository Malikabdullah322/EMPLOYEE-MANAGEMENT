import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { BASE_URL } from '../../utils/config';

const AddEmployee = () => {
    const [departments, setDepartments] = useState([]);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        employeeId: '',
        dob: '',
        gender: '',
        maritalStatus: '',
        designation: '',
        department: '',
        salary: '',
        password: '',
        role: '',
        phone: '',
        address: ''
    });
    const [image, setImage] = useState(null);
    const navigate = useNavigate();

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
        fetchDepartments();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleImageChange = (e) => {
        setImage(e.target.files[0]);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const data = new FormData();
        Object.keys(formData).forEach(key => {
            data.append(key, formData[key]);
        });
        if (image) {
            data.append('image', image);
        }

        try {
            const token = sessionStorage.getItem('token');
            const response = await axios.post(`${BASE_URL}/api/employees`, data, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'multipart/form-data'
                }
            });
            if (response.data.success) {
                navigate('/admin-dashboard/employees');
            }
        } catch (error) {
            if (error.response && !error.response.data.success) {
                alert(error.response.data.error);
            } else {
                console.error(error);
            }
        }
    };

    return (
        <div className='max-w-4xl mx-auto mt-10 bg-white p-8 rounded-md shadow-md font-inter'>
            <h2 className='text-3xl font-bold mb-6 text-gray-800 font-sans tracking-wide'>Add New Employee</h2>
            <form onSubmit={handleSubmit}>
                <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                    {/* Name */}
                    <div>
                        <label className='block text-sm font-medium text-gray-700'>Name</label>
                        <input type="text" name="name" onChange={handleChange} required className='mt-1 w-full p-2 border border-gray-300 rounded-md placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent' placeholder='Insert Name' />
                    </div>
                    {/* Email */}
                    <div>
                        <label className='block text-sm font-medium text-gray-700'>Email</label>
                        <input type="email" name="email" onChange={handleChange} required className='mt-1 w-full p-2 border border-gray-300 rounded-md placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent' placeholder='Insert Email' />
                    </div>
                    {/* Employee ID */}
                    <div>
                        <label className='block text-sm font-medium text-gray-700'>Employee ID</label>
                        <input type="text" name="employeeId" onChange={handleChange} required className='mt-1 w-full p-2 border border-gray-300 rounded-md placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent' placeholder='Employee ID' />
                    </div>
                    {/* DoB */}
                    <div>
                        <label className='block text-sm font-medium text-gray-700'>Date of Birth</label>
                        <input type="date" name="dob" onChange={handleChange} required className='mt-1 w-full p-2 border border-gray-300 rounded-md placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent' />
                    </div>
                    {/* Gender */}
                    <div>
                        <label className='block text-sm font-medium text-gray-700'>Gender</label>
                        <select name="gender" onChange={handleChange} required className='mt-1 w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white'>
                            <option value="">Select Gender</option>
                            <option value="male">Male</option>
                            <option value="female">Female</option>
                            <option value="other">Other</option>
                        </select>
                    </div>
                    {/* Marital Status */}
                    <div>
                        <label className='block text-sm font-medium text-gray-700'>Marital Status</label>
                        <select name="maritalStatus" onChange={handleChange} required className='mt-1 w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white'>
                            <option value="">Select Status</option>
                            <option value="single">Single</option>
                            <option value="married">Married</option>
                        </select>
                    </div>
                    {/* Designation */}
                    <div>
                        <label className='block text-sm font-medium text-gray-700'>Designation</label>
                        <input type="text" name="designation" onChange={handleChange} required className='mt-1 w-full p-2 border border-gray-300 rounded-md placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent' placeholder='Designation' />
                    </div>
                    {/* Department */}
                    <div>
                        <label className='block text-sm font-medium text-gray-700'>Department</label>
                        <select name="department" onChange={handleChange} required className='mt-1 w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white'>
                            <option value="">Select Department</option>
                            {departments.map((dept) => (
                                <option key={dept.id} value={dept.id}>{dept.name}</option>
                            ))}
                        </select>
                    </div>
                    {/* Salary */}
                    <div>
                        <label className='block text-sm font-medium text-gray-700'>Salary</label>
                        <input type="number" name="salary" onChange={handleChange} required className='mt-1 w-full p-2 border border-gray-300 rounded-md placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent' placeholder='Salary' />
                    </div>
                    {/* Phone Number */}
                    <div>
                        <label className='block text-sm font-medium text-gray-700'>Phone Number</label>
                        <input type="text" name="phone" onChange={handleChange} required className='mt-1 w-full p-2 border border-gray-300 rounded-md placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent' placeholder='Phone Number' />
                    </div>
                    {/* Address */}
                    <div className='col-span-2'>
                        <label className='block text-sm font-medium text-gray-700'>Address</label>
                        <textarea name="address" onChange={handleChange} required className='mt-1 w-full p-2 border border-gray-300 rounded-md placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none' placeholder='Address' rows="3"></textarea>
                    </div>
                    {/* Password */}
                    <div>
                        <label className='block text-sm font-medium text-gray-700'>Password</label>
                        <input type="password" name="password" onChange={handleChange} required className='mt-1 w-full p-2 border border-gray-300 rounded-md placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent' placeholder='********' />
                    </div>
                    {/* Role */}
                    <div>
                        <label className='block text-sm font-medium text-gray-700'>Role</label>
                        <select name="role" onChange={handleChange} required className='mt-1 w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white'>
                            <option value="">Select Role</option>
                            <option value="admin">Admin</option>
                            <option value="manager">Manager</option>
                            <option value="employee">Employee</option>
                        </select>
                    </div>
                    {/* Image Upload */}
                    <div>
                        <label className='block text-sm font-medium text-gray-700'>Upload Image</label>
                        <input type="file" name="image" onChange={handleImageChange} className='mt-1 w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent' accept="image/*" />
                    </div>
                    {/* Status */}
                    <div>
                        <label className='block text-sm font-medium text-gray-700'>Status</label>
                        <select name="status" onChange={handleChange} required className='mt-1 w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white'>
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                            <option value="on_leave">On Leave</option>
                            <option value="terminated">Terminated</option>
                        </select>
                    </div>
                </div>

                <button type='submit' className='w-full mt-6 bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-md transition duration-200'>Add Employee</button>
            </form>
        </div>
    );
};

export default AddEmployee;
