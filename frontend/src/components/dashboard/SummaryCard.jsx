import React from 'react';

const SummaryCard = ({ icon, text, number, color }) => {
    return (
        <div className='rounded flex bg-white pl-6 py-6 shadow'>
            <div className={`text-3xl flex items-center justify-center rounded-full p-4 ${color} text-white`}>
                {icon}
            </div>
            <div className='pl-4'>
                <p className='text-lg font-semibold text-gray-500'>{text}</p>
                <p className='text-2xl font-bold'>{number}</p>
            </div>
        </div>
    );
};

export default SummaryCard;
