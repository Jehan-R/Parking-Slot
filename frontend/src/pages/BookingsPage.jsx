import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import bookingService from '../services/bookingService';
import paymentService from '../services/paymentService';
import BookingList from '../components/bookings/BookingList';
import PageLoader from '../components/common/PageLoader';
import ConfirmModal from '../components/common/ConfirmModal';
import { toast } from 'react-toastify';

const BookingsPage = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [selectedBookingId, setSelectedBookingId] = useState(null);
  
  const navigate = useNavigate();

  useEffect(() => {
    fetchBookings();
  }, [statusFilter]);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const res = await bookingService.getMyBookings(0, statusFilter);
      if (res.success) setBookings(res.data.content);
    } catch (err) {
      toast.error('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelClick = (id) => {
    setSelectedBookingId(id);
    setCancelModalOpen(true);
  };

  const confirmCancel = async () => {
    try {
      const res = await bookingService.cancelBooking(selectedBookingId);
      if (res.success) {
        toast.success(res.message);
        fetchBookings();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to cancel booking');
    } finally {
      setCancelModalOpen(false);
    }
  };

  const handlePayClick = (booking) => {
    navigate(`/payment/${booking.id}`);
  };

  const handlePaymentSuccess = () => {
    fetchBookings();
  };

  return (
    <div className="animate-fade-in">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-heading font-bold text-gray-900">My Bookings</h1>
          <p className="text-gray-500 mt-2">Manage your parking reservations and payments.</p>
        </div>
        
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input-field w-full sm:w-auto"
        >
          <option value="ALL">All Status</option>
          <option value="PENDING">Pending Payment</option>
          <option value="CONFIRMED">Confirmed</option>
          <option value="ACTIVE">Active</option>
          <option value="COMPLETED">Completed</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>

      {loading ? (
        <div className="py-20 flex justify-center"><PageLoader /></div>
      ) : (
        <BookingList 
          bookings={bookings} 
          onCancel={handleCancelClick}
          onPay={handlePayClick}
        />
      )}

      <ConfirmModal
        isOpen={cancelModalOpen}
        title="Cancel Booking"
        message="Are you sure you want to cancel this booking? If you have already paid, your refund will be initiated automatically."
        confirmText="Yes, Cancel"
        variant="danger"
        onConfirm={confirmCancel}
        onCancel={() => setCancelModalOpen(false)}
      />
    </div>
  );
};

export default BookingsPage;
