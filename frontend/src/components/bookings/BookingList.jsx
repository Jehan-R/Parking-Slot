import React from 'react';
import BookingCard from './BookingCard';
import EmptyState from '../common/EmptyState';
import { FiCalendar } from 'react-icons/fi';

const BookingList = ({ bookings, onCancel, onPay }) => {
  if (!bookings || bookings.length === 0) {
    return (
      <EmptyState 
        icon={<FiCalendar className="w-8 h-8" />}
        title="No bookings found"
        message="You haven't made any parking reservations yet. Find an available slot and book it now!"
      />
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {bookings.map(booking => (
        <BookingCard 
          key={booking.id} 
          booking={booking} 
          onCancel={() => onCancel(booking.id)}
          onPay={() => onPay(booking)}
        />
      ))}
    </div>
  );
};

export default BookingList;
