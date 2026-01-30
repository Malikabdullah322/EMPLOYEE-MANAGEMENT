import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { BASE_URL } from '../../utils/config';

const AddLeave = () => {
    const [leave, setLeave] = useState({
        leaveType: '',
        startDate: '',
        endDate: '',
        reason: ''
    });
    const navigate = useNavigate();

    const [balances, setBalances] = useState(null);

    useEffect(() => {
        const fetchBalance = async () => {
            try {
                const token = sessionStorage.getItem('token');
                const response = await axios.get(`${BASE_URL}/api/leaves/my-balance`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                if (response.data.success) {
                    setBalances(response.data.balance);
                }
            } catch (error) {
                console.error("Failed to fetch balance", error);
            }
        };
        fetchBalance();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setLeave({ ...leave, [name]: value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Weekend Validation
        const start = new Date(leave.startDate);
        const end = new Date(leave.endDate);
        let current = new Date(start);

        while (current <= end) {
            const day = current.getDay();
            if (day === 0 || day === 6) { // 0=Sunday, 6=Saturday
                alert("You cannot apply for leave on weekends (Saturday/Sunday). Please select weekdays only.");
                return;
            }
            current.setDate(current.getDate() + 1);
        }

        try {
            const token = sessionStorage.getItem('token');
            const response = await axios.post(`${BASE_URL}/api/leaves`, leave, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            if (response.data.success) {
                navigate('/admin-dashboard/leaves');
            }
        } catch (error) {
            console.error(error);
            alert(error.response?.data?.error || "Failed to submit leave");
        }
    };

    return (
        <div className='max-w-2xl mx-auto mt-10 bg-white p-8 rounded-md shadow-md'>
            <h3 className='text-2xl font-bold mb-6'>Request Leave</h3>

            {balances && (
                <div className="grid grid-cols-3 gap-4 mb-6">
                    <div className="p-4 bg-blue-50 rounded shadow-sm text-center">
                        <p className="text-sm text-gray-500">Sick Leave</p>
                        <p className="text-xl font-bold text-blue-600">{balances.sick_leave}</p>
                    </div>
                    <div className="p-4 bg-green-50 rounded shadow-sm text-center">
                        <p className="text-sm text-gray-500">Vacation</p>
                        <p className="text-xl font-bold text-green-600">{balances.vacation_leave}</p>
                    </div>
                    <div className="p-4 bg-yellow-50 rounded shadow-sm text-center">
                        <p className="text-sm text-gray-500">Personal</p>
                        <p className="text-xl font-bold text-yellow-600">{balances.personal_leave}</p>
                    </div>
                </div>
            )}

            <form onSubmit={handleSubmit}>
                <div className='flex flex-col gap-4'>
                    <div>
                        <label className='block text-sm font-medium text-gray-700'>Leave Type</label>
                        <select name="leaveType" onChange={handleChange} required className='mt-1 p-2 block w-full border rounded-md'>
                            <option value="">Select Type</option>
                            <option value="sick">Sick Leave</option>
                            <option value="vacation">Vacation</option>
                            <option value="personal">Personal</option>
                        </select>
                    </div>
                    <div className='grid grid-cols-2 gap-4'>
                        <div>
                            <label className='block text-sm font-medium text-gray-700'>Start Date</label>
                            <input type="date" name="startDate" onChange={handleChange} required className='mt-1 p-2 block w-full border rounded-md' />
                        </div>
                        <div>
                            <label className='block text-sm font-medium text-gray-700'>End Date</label>
                            <input type="date" name="endDate" onChange={handleChange} required className='mt-1 p-2 block w-full border rounded-md' />
                        </div>
                    </div>
                    <div>
                        <label className='block text-sm font-medium text-gray-700'>Reason</label>
                        <textarea name="reason" rows="4" onChange={handleChange} required className='mt-1 p-2 block w-full border rounded-md' placeholder='Reason for leave'></textarea>
                    </div>
                </div>
                <button type='submit' className='w-full mt-6 bg-teal-600 hover:bg-teal-700 text-white font-bold py-2 px-4 rounded'>Submit Request</button>
            </form>
        </div>
    );
};

export default AddLeave;
