import React from 'react';

const StatusBadge = ({ status }) => {
  const statusConfig = {
    // Slot Statuses
    AVAILABLE: { color: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
    BOOKED: { color: 'bg-red-100 text-red-800 border-red-200' },
    MAINTENANCE: { color: 'bg-amber-100 text-amber-800 border-amber-200' },
    
    // Booking Statuses
    PENDING: { color: 'bg-blue-100 text-blue-800 border-blue-200' },
    CONFIRMED: { color: 'bg-indigo-100 text-indigo-800 border-indigo-200' },
    ACTIVE: { color: 'bg-purple-100 text-purple-800 border-purple-200' },
    COMPLETED: { color: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
    CANCELLED: { color: 'bg-gray-100 text-gray-800 border-gray-200' },
    
    // Payment Statuses
    CREATED: { color: 'bg-blue-100 text-blue-800 border-blue-200' },
    SUCCESS: { color: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
    FAILED: { color: 'bg-red-100 text-red-800 border-red-200' },
    REFUNDED: { color: 'bg-gray-100 text-gray-800 border-gray-200' },
  };

  const config = statusConfig[status] || { color: 'bg-gray-100 text-gray-800 border-gray-200' };

  return (
    <span className={`px-2.5 py-1 inline-flex text-xs leading-5 font-semibold rounded-full border ${config.color}`}>
      {status}
    </span>
  );
};

export default StatusBadge;
