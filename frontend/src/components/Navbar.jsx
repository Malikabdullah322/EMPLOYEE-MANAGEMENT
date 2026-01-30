import React from 'react';
import { useAuth } from '../context/AuthContext';
import { BASE_URL } from '../utils/config';
import { useTheme } from '../context/ThemeContext';
import { Search, Bell, Sun, Moon } from 'lucide-react';

const Navbar = () => {
    const { user } = useAuth();
    const { theme, toggleTheme } = useTheme();

    return (
        <div className="flex items-center justify-between h-16 bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 px-8 sticky top-0 z-40 transition-colors duration-300">
            {/* Left side: Page specific breadcrumbs or title could go here, or just search */}
            <div className="flex items-center">
                {/* Search Bar - hidden on mobile */}
                <div className="relative hidden md:block">
                    <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
                    <input
                        type="text"
                        placeholder="Search..."
                        className="pl-10 pr-4 py-2 border border-gray-200 dark:border-gray-700 rounded-full text-sm w-64 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white dark:bg-gray-800 dark:text-gray-200"
                    />
                </div>
            </div>

            <div className='flex items-center gap-6'>
                <button onClick={toggleTheme} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300 transition-colors">
                    {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
                </button>
                <div className="relative cursor-pointer">
                    <Bell size={22} className="text-gray-600 hover:text-gray-800 transition-colors" />
                    <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-[10px] text-white flex items-center justify-center font-bold shadow-sm">3</span>
                </div>

                <div className="h-8 w-px bg-gray-200"></div>

                <div className='flex items-center gap-3'>
                    <div className="text-right hidden md:block">
                        <p className='text-sm font-semibold text-gray-800 leading-tight'>{user?.name}</p>
                        <p className='text-xs text-gray-500 capitalize'>{user?.role}</p>
                    </div>
                    {/* Avatar */}
                    <div className="w-10 h-10 rounded-full bg-gray-100 ring-2 ring-white shadow-sm flex items-center justify-center overflow-hidden">
                        {user && user.avatar ? (
                            <img src={`${BASE_URL}/uploads/${user.avatar}`} alt="Profile" className="w-full h-full object-cover" />
                        ) : (
                            <span className="text-gray-600 font-bold text-lg">{user?.name?.charAt(0)}</span>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Navbar;
