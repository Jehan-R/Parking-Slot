import React from 'react';

const EmptyState = ({ title, message, icon, actionButton }) => {
  return (
    <div className="flex flex-col items-center justify-center p-8 bg-white rounded-2xl border border-gray-100 text-center min-h-[300px]">
      {icon && (
        <div className="w-16 h-16 rounded-full bg-blue-50 text-primary flex items-center justify-center mb-4">
          {icon}
        </div>
      )}
      <h3 className="text-lg font-heading font-semibold text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-500 mb-6 max-w-md">{message}</p>
      {actionButton && <div>{actionButton}</div>}
    </div>
  );
};

export default EmptyState;
