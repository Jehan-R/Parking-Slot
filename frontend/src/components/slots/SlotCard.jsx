import React from 'react';
import StatusBadge from '../common/StatusBadge';
import { FiMapPin, FiBox, FiClock, FiCheckCircle } from 'react-icons/fi';

const SlotCard = ({ slot, onBookClick }) => {
  return (
    <div className="bg-white rounded-2xl p-6 border border-gray-100 card-shadow flex flex-col h-full animate-fade-in group relative overflow-hidden text-left">
      <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-blue-50 to-transparent -mr-8 -mt-8 rounded-full z-0 group-hover:scale-150 transition-transform duration-500"></div>
      
      <div className="flex justify-between items-start mb-4 relative z-10">
        <div>
          <h3 className="text-xl font-heading font-bold text-gray-900 group-hover:text-primary transition-colors">
            {slot.slotNumber}
          </h3>
          <p className="text-sm font-medium text-gray-500 flex items-center gap-1 mt-1">
            <FiBox className="w-4 h-4" /> {slot.slotType}
          </p>
        </div>
        <StatusBadge status={slot.status} />
      </div>

      <div className="space-y-3 mb-6 flex-1 relative z-10">
        <div className="flex items-center gap-2 text-gray-600">
          <FiMapPin className="w-5 h-5 text-gray-400" />
          <span className="text-sm">Zone {slot.zone}, Floor {slot.floor}</span>
        </div>
        <div className="flex items-center gap-2 text-gray-600">
          <FiClock className="w-5 h-5 text-gray-400" />
          <span className="text-sm">Available 24/7</span>
        </div>
        {slot.description && (
          <div className="flex items-start gap-2 text-gray-600">
            <FiCheckCircle className="w-5 h-5 text-gray-400 shrink-0 mt-0.5" />
            <span className="text-sm line-clamp-2">{slot.description}</span>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-gray-100 mt-auto relative z-10">
        <div>
          <span className="text-2xl font-bold text-gray-900">₹{slot.pricePerHour}</span>
          <span className="text-sm text-gray-500 font-medium">/hr</span>
        </div>
        <button 
          onClick={() => onBookClick(slot)}
          disabled={slot.status !== 'AVAILABLE'}
          className={`px-5 py-2.5 rounded-lg font-medium transition-all duration-200 transform hover:translate-y-px ${
            slot.status === 'AVAILABLE' 
              ? 'bg-primary text-white hover:bg-primary-light hover:shadow-lg hover:shadow-primary/20' 
              : 'bg-gray-100 text-gray-400 cursor-not-allowed'
          }`}
        >
          {slot.status === 'AVAILABLE' ? 'Book Now' : 'Not Available'}
        </button>
      </div>
    </div>
  );
};

export default SlotCard;
