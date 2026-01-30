import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { BASE_URL } from '../utils/config';

const ForgotPassword = () => {
    const [email, setEmail] = useState('');
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setMessage('');

        try {
            const response = await axios.post(`${BASE_URL}/api/auth/forgot-password`, { email });
            if (response.data.message) {
                setMessage(response.data.message);
            }
        } catch (err) {
            if (err.response && err.response.data && err.response.data.error) {
                setError(err.response.data.error);
            } else {
                setError("Server Error");
            }
        }
    };

    return (
        <div className="flex items-center justify-center h-screen bg-gray-50 font-inter">
            <div className="w-full max-w-md p-8 bg-white rounded-xl shadow-lg border border-gray-100">
                <div className="text-center mb-8">
                    <h1 className="text-2xl font-bold text-blue-600 mb-2">Forgot Password</h1>
                    <p className="text-gray-500">Enter your email to reset your password.</p>
                </div>

                {error && <div className="p-3 mb-4 text-sm text-red-600 bg-red-50 rounded border border-red-100">{error}</div>}
                {message && <div className="p-3 mb-4 text-sm text-green-600 bg-green-50 rounded border border-green-100">{message}</div>}

                <form className="space-y-5" onSubmit={handleSubmit}>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                        <input
                            type="email"
                            required
                            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all placeholder-gray-400"
                            placeholder="admin@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>

                    <button
                        type="submit"
                        className="w-full py-2.5 text-white bg-blue-600 rounded-lg hover:bg-blue-700 font-semibold shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
                    >
                        Send Reset Link
                    </button>

                    <div className="mt-6 text-center">
                        <p className="text-sm text-gray-500">
                            Remembered your password? <button type="button" onClick={() => navigate('/login')} className="text-blue-600 font-medium hover:text-blue-800">Sign In</button>
                        </p>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ForgotPassword;
