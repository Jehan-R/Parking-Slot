import React from 'react';

const StatCard = ({ title, value, icon, colorClass, trendText, trendUp }) => {
  return (
    <div className="bg-white p-6 rounded-2xl border border-gray-100 card-shadow flex flex-col relative overflow-hidden group">
      <div className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl ${colorClass} opacity-10 -mr-8 -mt-8 rounded-full z-0 group-hover:scale-150 transition-transform duration-500`}></div>
      
      <div className="flex justify-between items-start z-10 relative">
        <div>
          <p className="text-sm font-medium text-gray-500 mb-1">{title}</p>
          <h3 className="text-3xl font-heading font-bold text-gray-900">{value}</h3>
          
          {trendText && (
            <div className={`flex items-center gap-1 mt-2 text-xs font-semibold ${trendUp ? 'text-emerald-600' : 'text-red-500'}`}>
              <svg className={`w-3 h-3 ${trendUp ? '' : 'rotate-180'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
              <span>{trendText}</span>
            </div>
          )}
        </div>
        <div className={`p-3 rounded-xl ${colorClass} bg-opacity-20 text-current`}>
          {icon}
        </div>
      </div>
    </div>
  );
};

export default StatCard;
