import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { BASE_URL } from '../../utils/config';

const EditDepartment = () => {
    const { id } = useParams();
    const [department, setDepartment] = useState({
        name: '',
        description: ''
    });
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const token = sessionStorage.getItem('token');
                const [deptResponse, allDeptsResponse] = await Promise.all([
                    axios.get(`${BASE_URL}/api/departments/${id}`, { headers: { Authorization: `Bearer ${token}` } }),
                    axios.get(`${BASE_URL}/api/departments`, { headers: { Authorization: `Bearer ${token}` } })
                ]);

                if (deptResponse.data.success) {
                    setDepartment(deptResponse.data.department);
                }
                if (allDeptsResponse.data.success) {
                    setDepartments(allDeptsResponse.data.departments);
                }
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [id]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setDepartment({ ...department, [name]: value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const token = sessionStorage.getItem('token');
            const response = await axios.put(`${BASE_URL}/api/departments/${id}`, department, {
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

    if (loading) return <div>Loading...</div>;

    return (
        <div className='max-w-3xl mx-auto mt-10 bg-white p-8 rounded-md shadow-md w-96 font-inter'>
            <h3 className='text-2xl font-bold mb-6 text-gray-800 font-sans'>Edit Department</h3>
            <form onSubmit={handleSubmit} className='space-y-6'>
                <div>
                    <label htmlFor="name" className='text-sm font-medium text-gray-700'>Department Name</label>
                    <input
                        type="text"
                        name="name"
                        onChange={handleChange}
                        value={department.name}
                        placeholder='Enter Deparment Name'
                        className='mt-1 w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500'
                        required
                    />
                </div>
                <div>
                    <label htmlFor="parent_id" className='block text-md font-medium text-gray-700 mb-2'>Parent Department (Optional)</label>
                    <select
                        name="parent_id"
                        onChange={handleChange}
                        value={department.parent_id || ''}
                        className='w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200 bg-white'
                    >
                        <option value="">None</option>
                        {departments.filter(d => d.id !== parseInt(id)).map(dep => (
                            <option key={dep.id} value={dep.id}>{dep.name}</option>
                        ))}
                    </select>
                </div>
                <div>
                    <label htmlFor="description" className='text-sm font-medium text-gray-700'>Description</label>
                    <textarea
                        name="description"
                        onChange={handleChange}
                        value={department.description}
                        placeholder='Description'
                        className='mt-1 w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500'
                        rows="4"
                    />
                </div>
                <button type='submit' className='w-full mt-6 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded transition-colors'>Edit Department</button>
            </form>
        </div>
    );
};

export default EditDepartment;
