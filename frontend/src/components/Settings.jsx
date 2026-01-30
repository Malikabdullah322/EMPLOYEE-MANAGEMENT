import React, { useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { BASE_URL } from '../utils/config';

const Settings = () => {
    const [oldPassword, setOldPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (newPassword !== confirmPassword) {
            setError("Passwords do not match");
            return;
        }

        try {
            const token = sessionStorage.getItem('token');
            const response = await axios.put(`${BASE_URL}/api/auth/change-password`,
                { oldPassword, newPassword },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            if (response.data.success) {
                setSuccess("Password updated successfully");
                setOldPassword('');
                setNewPassword('');
                setConfirmPassword('');
            }
        } catch (error) {
            setError(error.response?.data?.error || "Failed to change password");
        }
    };

    return (
        <div className='max-w-3xl mx-auto mt-10 bg-white p-8 rounded-2xl shadow-md w-full border border-gray-100 font-inter'>
            <h2 className='text-3xl font-bold mb-8 text-gray-800 font-sans tracking-wide'>Change Password</h2>
            {error && <div className="p-3 mb-4 text-sm text-red-600 bg-red-50 rounded border border-red-100">{error}</div>}
            {success && <div className="p-3 mb-4 text-sm text-green-600 bg-green-50 rounded border border-green-100">{success}</div>}

            <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                    <label className="block text-md font-medium text-gray-700 mb-2">Old Password</label>
                    <input
                        type="password"
                        required
                        className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200"
                        placeholder="Current Password"
                        value={oldPassword}
                        onChange={(e) => setOldPassword(e.target.value)}
                    />
                </div>
                <div>
                    <label className="block text-md font-medium text-gray-700 mb-2">New Password</label>
                    <input
                        type="password"
                        required
                        className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200"
                        placeholder="New Password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                    />
                </div>
                <div>
                    <label className="block text-md font-medium text-gray-700 mb-2">Confirm New Password</label>
                    <input
                        type="password"
                        required
                        className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200"
                        placeholder="Confirm New Password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                    />
                </div>
                <button type="submit" className="w-full mt-4 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg shadow-sm transition duration-300 transform hover:-translate-y-0.5">Change Password</button>
            </form>
        </div>
    );
};

export default Settings;
