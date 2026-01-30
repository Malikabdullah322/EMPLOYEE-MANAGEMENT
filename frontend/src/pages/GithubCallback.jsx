import React, { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { BASE_URL } from '../utils/config';

const GithubCallback = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const { loginWithToken } = useAuth();
    const code = searchParams.get('code');

    useEffect(() => {
        const verifyGithub = async () => {
            if (code) {
                try {
                    const res = await axios.post(`${BASE_URL}/api/auth/github`, { code });
                    if (res.data.success) {
                        loginWithToken(res.data.token, res.data.user);
                        navigate('/admin-dashboard');
                    }
                } catch (error) {
                    console.error("Github Login Error", error);
                    navigate('/login');
                }
            }
        };
        verifyGithub();
    }, [code, navigate, loginWithToken]);

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-50">
            <div className="text-center">
                <h2 className="text-2xl font-semibold text-gray-700">Processing GitHub Login...</h2>
                <p className="text-gray-500 mt-2">Please wait while we log you in.</p>
            </div>
        </div>
    );
};

export default GithubCallback;
