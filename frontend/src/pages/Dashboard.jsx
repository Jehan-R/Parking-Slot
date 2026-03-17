import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import bookingService from '../services/bookingService';
import BookingList from '../components/bookings/BookingList';
import PageLoader from '../components/common/PageLoader';
import ConfirmModal from '../components/common/ConfirmModal';
import { toast } from 'react-toastify';
import { Link } from 'react-router-dom';
import StatCard from '../components/admin/StatCard';
import { FiCalendar, FiClock, FiCheckCircle } from 'react-icons/fi';

const Dashboard = () => {
  const { user } = useAuth();
  const [recentBookings, setRecentBookings] = useState([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, completed: 0 });
  const [loading, setLoading] = useState(true);
  
  // Modals state
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [selectedBookingId, setSelectedBookingId] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const res = await bookingService.getMyBookings(0, 'ALL');
      if (res.success) {
        setRecentBookings(res.data.content);
        
        // Calculate basic stats for user
        const all = res.data.content;
        setStats({
          total: res.data.totalElements,
          pending: all.filter(b => b.status === 'PENDING').length,
          completed: all.filter(b => b.status === 'COMPLETED').length
        });
      }
    } catch (err) {
      toast.error('Failed to load dashboard data');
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
        fetchDashboardData();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to cancel booking');
    } finally {
      setCancelModalOpen(false);
    }
  };

  const handlePay = (booking) => {
    // We will redirect to a dedicated checkout page or show modal
    toast.info("Redirecting to payment for " + booking.bookingRef);
  };

  if (loading) return <PageLoader />;

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Wave header */}
      <div className="bg-primary rounded-2xl p-8 relative overflow-hidden text-white shadow-lg">
        <div className="absolute -top-24 -right-24 w-64 h-64 bg-white opacity-5 rounded-full blur-2xl"></div>
        <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-accent opacity-20 rounded-full blur-2xl"></div>
        
        <div className="relative z-10">
          <h1 className="text-3xl font-heading font-bold mb-2">Hello, {user?.name.split(' ')[0]}! 👋</h1>
          <p className="text-blue-100 max-w-xl">Welcome to your ParkEase dashboard. Manage your vehicles, track your bookings, and find your next parking spot easily.</p>
          
          <div className="mt-6 flex gap-3">
            <Link to="/slots" className="bg-accent hover:bg-accent-dark text-white font-medium py-2.5 px-6 rounded-lg transition-colors shadow-sm inline-flex items-center gap-2">
              <FiCalendar /> Book a Slot
            </Link>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard 
          title="Total Bookings" 
          value={stats.total} 
          icon={<FiCalendar className="w-6 h-6" />}
          colorClass="text-blue-500 bg-blue-500"
        />
        <StatCard 
          title="Pending Payments" 
          value={stats.pending} 
          icon={<FiClock className="w-6 h-6" />}
          colorClass="text-accent bg-accent"
        />
        <StatCard 
          title="Completed" 
          value={stats.completed} 
          icon={<FiCheckCircle className="w-6 h-6" />}
          colorClass="text-emerald-500 bg-emerald-500"
        />
      </div>

      <div>
        <div className="flex justify-between items-end mb-4">
          <h2 className="text-xl font-heading font-bold text-gray-900">Recent Bookings</h2>
          <Link to="/bookings" className="text-sm font-medium text-primary hover:text-accent transition-colors">
            View All →
          </Link>
        </div>
        <BookingList 
          bookings={recentBookings.slice(0, 4)} 
          onCancel={handleCancelClick}
          onPay={handlePay}
        />
      </div>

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

export default Dashboard;
