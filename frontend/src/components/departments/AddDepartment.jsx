import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { BASE_URL } from '../../utils/config';

const AddDepartment = () => {
    const [department, setDepartment] = useState({
        name: '',
        description: '',
        parent_id: ''
    });
    const navigate = useNavigate();

    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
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
        fetchDepartments();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setDepartment({ ...department, [name]: value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const token = sessionStorage.getItem('token');
            const response = await axios.post(`${BASE_URL}/api/departments`, department, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            if (response.data.success) {
                navigate('/admin-dashboard/departments');
            }
        } catch (error) {
            console.error(error);
        }
    };

    return (
        <div className='max-w-3xl mx-auto mt-10 bg-white p-8 rounded-2xl shadow-md w-full border border-gray-100 font-inter'>
            <h2 className='text-3xl font-bold mb-8 text-gray-800 font-sans tracking-wide'>Add New Department</h2>
            <form onSubmit={handleSubmit} className='space-y-6'>
                <div>
                    <label htmlFor="name" className='block text-md font-medium text-gray-700 mb-2'>Department Name</label>
                    <input
                        type="text"
                        name="name"
                        onChange={handleChange}
                        placeholder='Enter Department Name'
                        className='w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200'
                        required
                    />
                </div>
                <div>
                    <label htmlFor="parent_id" className='block text-md font-medium text-gray-700 mb-2'>Parent Department (Optional)</label>
                    <select
                        name="parent_id"
                        onChange={handleChange}
                        className='w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200 bg-white'
                    >
                        <option value="">None</option>
                        {departments.map(dep => (
                            <option key={dep.id} value={dep.id}>{dep.name}</option>
                        ))}
                    </select>
                </div>
                <div>
                    <label htmlFor="description" className='block text-md font-medium text-gray-700 mb-2'>Description</label>
                    <textarea
                        name="description"
                        onChange={handleChange}
                        placeholder='Enter Description'
                        className='w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200 resize-none'
                        rows="4"
                    />
                </div>
                <button type='submit' className='w-full mt-4 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg shadow-sm transition duration-300 transform hover:-translate-y-0.5'>Add Department</button>
            </form>
        </div>
    );
};

export default AddDepartment;
