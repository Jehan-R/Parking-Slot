import React from 'react';
import { FiSearch, FiFilter } from 'react-icons/fi';

const SlotFilters = ({ filters, onFilterChange }) => {
  
  const handleChange = (e) => {
    const { name, value } = e.target;
    onFilterChange({ ...filters, [name]: value });
  };

  return (
    <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm mb-6 flex flex-col sm:flex-row gap-4">
      
      <div className="flex-1 relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <FiSearch className="text-gray-400" />
        </div>
        <input
          type="text"
          name="search"
          value={filters.search || ''}
          onChange={handleChange}
          placeholder="Search slot number..."
          className="w-full pl-10 pr-4 py-2 bg-gray-50 border-transparent focus:bg-white focus:ring-2 focus:ring-accent focus:border-transparent rounded-lg text-sm transition-colors"
        />
      </div>

      <div className="flex gap-3 overflow-x-auto pb-1 sm:pb-0">
        <div className="relative flex-shrink-0">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <FiFilter className="text-gray-400" />
          </div>
          <select
            name="status"
            value={filters.status || 'ALL'}
            onChange={handleChange}
            className="pl-9 pr-8 py-2 bg-gray-50 border-transparent focus:bg-white focus:ring-2 focus:ring-accent focus:border-transparent rounded-lg text-sm appearance-none cursor-pointer"
          >
            <option value="ALL">All Status</option>
            <option value="AVAILABLE">Available</option>
            <option value="BOOKED">Booked</option>
            <option value="MAINTENANCE">Maintenance</option>
          </select>
        </div>

        <select
          name="type"
          value={filters.type || 'ALL'}
          onChange={handleChange}
          className="px-4 py-2 bg-gray-50 border-transparent focus:bg-white focus:ring-2 focus:ring-accent focus:border-transparent rounded-lg text-sm appearance-none cursor-pointer flex-shrink-0"
        >
          <option value="ALL">All Types</option>
          <option value="CAR">Car</option>
          <option value="BIKE">Bike</option>
          <option value="TRUCK">Truck</option>
        </select>
      </div>

    </div>
  );
};

export default SlotFilters;
