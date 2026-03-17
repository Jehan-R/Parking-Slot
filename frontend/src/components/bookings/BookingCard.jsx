import React from 'react';
import { format } from 'date-fns';
import StatusBadge from '../common/StatusBadge';
import { FiClock, FiCalendar, FiMapPin, FiCreditCard } from 'react-icons/fi';

const BookingCard = ({ booking, onCancel, onPay }) => {
  const isPending = booking.status === 'PENDING';
  const isCancellable = booking.status === 'PENDING' || booking.status === 'CONFIRMED';
  
  return (
    <div className="bg-white rounded-2xl border border-gray-100 card-shadow overflow-hidden flex flex-col group text-left relative">
      <div className="p-5 border-b border-gray-50 flex justify-between items-start bg-gray-50/50">
        <div>
          <p className="text-xs text-gray-500 mb-1 font-medium uppercase tracking-wider">Booking Ref</p>
          <p className="font-heading font-bold text-gray-900">{booking.bookingRef}</p>
        </div>
        <StatusBadge status={booking.status} />
      </div>
      
      <div className="p-5 flex-1 relative">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-primary/5 rounded-full blur-2xl z-0 pointer-events-none"></div>
        
        <div className="flex gap-4 items-start mb-6 relative z-10">
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-primary flex items-center justify-center font-bold text-xl shrink-0">
            {booking.slot.slotNumber}
          </div>
          <div>
            <h4 className="font-semibold text-gray-900">{booking.slot.slotType} Parking</h4>
            <p className="text-sm text-gray-500 flex items-center gap-1 mt-1">
              <FiMapPin className="w-4 h-4" /> Zone {booking.slot.zone}, Floor {booking.slot.floor}
            </p>
          </div>
        </div>
        
        <div className="space-y-3 relative z-10">
          <div className="flex justify-between items-center text-sm py-2 border-b border-gray-50">
            <div className="flex items-center gap-2 text-gray-500">
              <FiCalendar className="w-4 h-4" /> Date
            </div>
            <span className="font-medium text-gray-900">
              {format(new Date(booking.startTime), 'MMM dd, yyyy')}
            </span>
          </div>
          
          <div className="flex justify-between items-center text-sm py-2 border-b border-gray-50">
            <div className="flex items-center gap-2 text-gray-500">
              <FiClock className="w-4 h-4" /> Duration
            </div>
            <span className="font-medium text-gray-900">
              {format(new Date(booking.startTime), 'hh:mm a')} - {format(new Date(booking.endTime), 'hh:mm a')}
              <span className="ml-2 text-gray-400">({booking.durationHours}h)</span>
            </span>
          </div>

          <div className="flex justify-between items-center text-sm pt-2">
            <div className="flex items-center gap-2 text-gray-500">
              <FiCreditCard className="w-4 h-4" /> Total Amount
            </div>
            <span className="font-bold text-primary text-base">
              ₹{booking.totalAmount.toFixed(2)}
            </span>
          </div>
        </div>
      </div>
      
      {(isPending || isCancellable) && (
        <div className="p-4 bg-gray-50 border-t border-gray-100 flex gap-3">
          {isCancellable && (
            <button 
              onClick={onCancel}
              className="flex-1 btn-outline bg-white hover:bg-red-50 hover:text-red-600 hover:border-red-200 !border-gray-200 !text-gray-700 font-medium py-2 px-4 rounded-lg transition-colors text-sm"
            >
              Cancel Booking
            </button>
          )}
          {isPending && (
            <button 
              onClick={onPay}
              className="flex-1 bg-accent hover:bg-accent-dark text-white font-medium py-2 px-4 rounded-lg transition-colors text-sm shadow-sm"
            >
              Pay Now
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default BookingCard;
