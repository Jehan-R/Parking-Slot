import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { toast } from 'react-toastify';
import StatCard from '../components/admin/StatCard';
import SlotFormModal from '../components/admin/SlotFormModal';
import StatusBadge from '../components/common/StatusBadge';
import PageLoader from '../components/common/PageLoader';
import { FiUsers, FiBox, FiCalendar, FiDollarSign } from 'react-icons/fi';

const AdminPanel = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modal for creating/updating slots
  const [isSlotModalOpen, setIsSlotModalOpen] = useState(false);
  const [editingSlot, setEditingSlot] = useState(null);

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'dashboard') {
        const { data } = await api.get('/admin/dashboard');
        if (data.success) setStats(data.data);
      } else if (activeTab === 'slots') {
        const { data } = await api.get('/slots');
        if (data.success) setSlots(data.data);
      } else if (activeTab === 'bookings') {
        const { data } = await api.get('/bookings?size=100'); // simple all bookings call
        if (data.success) setBookings(data.data?.content || []);
      } else if (activeTab === 'users') {
        const { data } = await api.get('/admin/users');
        if (data.success) setUsers(data.data);
      }
    } catch (err) {
      toast.error('Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleUser = async (id) => {
    try {
      const { data } = await api.patch(`/admin/users/${id}/toggle`);
      if (data.success) {
        toast.success(data.message);
        fetchData();
      }
    } catch (err) {
      toast.error('Failed to toggle user status');
    }
  };

  const handleDeleteSlot = async (id) => {
    if(!window.confirm('Are you sure you want to delete this slot?')) return;
    try {
      const { data } = await api.delete(`/slots/${id}`);
      if (data.success) {
        toast.success(data.message);
        fetchData();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete slot');
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="mb-8 flex flex-col sm:flex-row justify-between sm:items-end gap-4">
        <div>
          <h1 className="text-3xl font-heading font-bold text-gray-900 flex items-center gap-2">
            <span className="w-8 h-8 bg-primary rounded-lg text-white flex items-center justify-center text-sm">
              <FiBox />
            </span>
            Admin Panel
          </h1>
          <p className="text-gray-500 mt-2">Manage platform configurations and view analytics.</p>
        </div>
        
        {activeTab === 'slots' && (
          <button 
            onClick={() => { setEditingSlot(null); setIsSlotModalOpen(true); }}
            className="btn-primary"
          >
            + Add New Slot
          </button>
        )}
      </div>

      <div className="flex overflow-x-auto border-b border-gray-200 mb-8 pb-px">
        {['dashboard', 'slots', 'bookings', 'users'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`py-3 px-6 font-medium text-sm capitalize whitespace-nowrap border-b-2 transition-colors ${
              activeTab === tab 
                ? 'border-primary text-primary bg-blue-50/50 rounded-t-lg' 
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50 rounded-t-lg'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {loading && activeTab === 'dashboard' ? <PageLoader /> : null}

      {/* DASHBOARD TAB */}
      {activeTab === 'dashboard' && stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard title="Total Revenue (Month)" value={`₹${stats.monthlyRevenue || 0}`} icon={<FiDollarSign className="w-6 h-6" />} colorClass="text-emerald-500 bg-emerald-500" trendText="via Gateway" trendUp={true} />
          <StatCard title="Total Bookings" value={stats.totalBookings} icon={<FiCalendar className="w-6 h-6" />} colorClass="text-blue-500 bg-blue-500" />
          <StatCard title="Available Slots" value={stats.availableSlots} icon={<FiBox className="w-6 h-6" />} colorClass="text-accent bg-accent" trendText={`${stats.bookedSlots} Currently Booked`} trendUp={true} />
          <StatCard title="Total Users" value={stats.totalUsers} icon={<FiUsers className="w-6 h-6" />} colorClass="text-purple-500 bg-purple-500" />
        </div>
      )}

      {/* SLOTS TAB */}
      {activeTab === 'slots' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden relative">
          {loading && <div className="absolute inset-0 bg-white/50 flex items-center justify-center z-10"><div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin"></div></div>}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-600 font-medium border-b border-gray-100">
                <tr>
                  <th className="px-6 py-4">Slot No.</th>
                  <th className="px-6 py-4">Type</th>
                  <th className="px-6 py-4">Zone/Floor</th>
                  <th className="px-6 py-4">Price/hr</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {slots.map(s => (
                  <tr key={s.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4 font-semibold text-gray-900">{s.slotNumber}</td>
                    <td className="px-6 py-4">{s.slotType}</td>
                    <td className="px-6 py-4">{s.zone} / {s.floor}</td>
                    <td className="px-6 py-4">₹{s.pricePerHour}</td>
                    <td className="px-6 py-4"><StatusBadge status={s.status} /></td>
                    <td className="px-6 py-4 text-right">
                      <button onClick={() => { setEditingSlot(s); setIsSlotModalOpen(true); }} className="text-primary hover:text-primary-light font-medium mr-3">Edit</button>
                      <button onClick={() => handleDeleteSlot(s.id)} className="text-red-500 hover:text-red-700 font-medium">Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* BOOKINGS TAB */}
      {activeTab === 'bookings' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden relative">
          {loading && <div className="absolute inset-0 bg-white/50 flex items-center justify-center z-10"><div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin"></div></div>}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-600 font-medium border-b border-gray-100">
                <tr>
                  <th className="px-6 py-4">Ref</th>
                  <th className="px-6 py-4">User</th>
                  <th className="px-6 py-4">Slot</th>
                  <th className="px-6 py-4">Amount</th>
                  <th className="px-6 py-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {bookings.map(b => (
                  <tr key={b.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4 font-mono text-xs">{b.bookingRef}</td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-gray-900">{b.user?.name}</div>
                      <div className="text-gray-500 text-xs">{b.user?.email}</div>
                    </td>
                    <td className="px-6 py-4">{b.slot?.slotNumber}</td>
                    <td className="px-6 py-4 font-semibold text-primary">₹{b.totalAmount?.toFixed(2)}</td>
                    <td className="px-6 py-4"><StatusBadge status={b.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* USERS TAB */}
      {activeTab === 'users' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden relative">
          {loading && <div className="absolute inset-0 bg-white/50 flex items-center justify-center z-10"><div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin"></div></div>}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-600 font-medium border-b border-gray-100">
                <tr>
                  <th className="px-6 py-4">Name</th>
                  <th className="px-6 py-4">Email</th>
                  <th className="px-6 py-4">Role</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {users.map(u => (
                  <tr key={u.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4 font-medium text-gray-900">{u.name}</td>
                    <td className="px-6 py-4">{u.email}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 text-xs rounded-md ${u.role === 'ADMIN' ? 'bg-purple-100 text-purple-700 font-bold' : 'bg-gray-100 text-gray-600'}`}>{u.role}</span>
                    </td>
                    <td className="px-6 py-4">
                      {u.role === 'ADMIN' ? (
                        <span className="text-emerald-500 font-medium">Active (Admin)</span>
                      ) : (
                        <span className={true ? 'text-emerald-500' : 'text-red-500'}>Active</span> // Assuming true for now as active flag isn't returned in DTO yet, but button exists
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      {u.role !== 'ADMIN' && (
                        <button onClick={() => handleToggleUser(u.id)} className="text-secondary hover:text-primary font-medium">Toggle Status</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Reused generic overlay modal for slots */}
      <SlotFormModal 
        isOpen={isSlotModalOpen} 
        onClose={() => setIsSlotModalOpen(false)} 
        slot={editingSlot} 
        onSave={() => { setIsSlotModalOpen(false); fetchData(); }} 
      />

    </div>
  );
};

export default AdminPanel;
