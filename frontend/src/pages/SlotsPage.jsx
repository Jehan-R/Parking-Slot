import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import slotService from '../services/slotService';
import bookingService from '../services/bookingService';
import SlotGrid from '../components/slots/SlotGrid';
import SlotFilters from '../components/slots/SlotFilters';
import PageLoader from '../components/common/PageLoader';
import ConfirmModal from '../components/common/ConfirmModal';
import { useNavigate } from 'react-router-dom';
import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";
import { addHours, setMinutes, setSeconds } from 'date-fns';

const SlotsPage = () => {
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    status: 'ALL',
    type: 'ALL',
    search: '',
  });
  
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  
  // Default values for booking
  const [bookingData, setBookingData] = useState({
    startTime: setSeconds(setMinutes(addHours(new Date(), 1), 0), 0),
    durationHours: 1,
    notes: ''
  });

  const navigate = useNavigate();

  useEffect(() => {
    fetchSlots();
  }, [filters]);

  const fetchSlots = async () => {
    try {
      setLoading(true);
      const res = await slotService.getAllSlots(filters);
      if (res.success) setSlots(res.data);
    } catch (err) {
      toast.error('Failed to load parking slots');
    } finally {
      setLoading(false);
    }
  };

  const handleBookClick = (slot) => {
    setSelectedSlot(slot);
    setBookingData(prev => ({ ...prev, startTime: setSeconds(setMinutes(addHours(new Date(), 1), 0), 0), durationHours: 1 }));
    setIsBookingModalOpen(true);
  };

  const handleConfirmBooking = async () => {
    try {
      if (bookingData.durationHours < 1) {
        toast.error('Minimum booking duration is 1 hour');
        return;
      }
      
      const endTime = addHours(bookingData.startTime, parseInt(bookingData.durationHours));
      
      const payload = {
        slotId: selectedSlot.id,
        startTime: bookingData.startTime.toISOString(),
        endTime: endTime.toISOString(),
        notes: bookingData.notes
      };
      
      const response = await bookingService.createBooking(payload); // Changed to payload, as bookingData doesn't contain slotId
      if (response.success) {
        toast.success('Booking created! Please complete payment.');
        setIsBookingModalOpen(false);
        navigate(`/payment/${response.data.id}`);
      }
    } catch (err) {
      console.error('Booking failed:', err);
      if (err.response?.data?.errors) {
        const errorMessages = Object.values(err.response.data.errors).join(', ');
        toast.error(`Validation failed: ${errorMessages}`);
      } else {
        toast.error(err.response?.data?.message || 'Failed to confirm booking. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading && slots.length === 0) return <PageLoader />;

  return (
    <div className="animate-fade-in">
      <div className="mb-8">
        <h1 className="text-3xl font-heading font-bold text-gray-900">Find Parking</h1>
        <p className="text-gray-500 mt-2">Discover and reserve the perfect parking slot for your vehicle.</p>
      </div>

      <SlotFilters filters={filters} onFilterChange={setFilters} />
      
      <SlotGrid slots={slots} onBookClick={handleBookClick} />

      {/* Custom Booking Modal instead of generic ConfirmModal because we need inputs */}
      {isBookingModalOpen && selectedSlot && (
        <div className="fixed inset-0 bg-black/50 z-50 flex justify-center items-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md transform transition-all animate-fade-in">
            <div className="p-6 border-b border-gray-100">
              <h3 className="text-xl font-heading font-semibold text-gray-900">Book {selectedSlot.slotNumber}</h3>
              <p className="text-sm text-gray-500 mt-1">₹{selectedSlot.pricePerHour}/hr • {selectedSlot.slotType}</p>
            </div>
            
            <div className="p-6 space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Start Time</label>
                <DatePicker
                  selected={bookingData.startTime}
                  onChange={(date) => setBookingData(prev => ({ ...prev, startTime: date }))}
                  showTimeSelect
                  minDate={new Date()}
                  dateFormat="MMMM d, yyyy h:mm aa"
                  className="input-field w-full"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Duration (Hours)</label>
                <input 
                  type="number" 
                  min="1" 
                  max="72"
                  value={bookingData.durationHours}
                  onChange={(e) => setBookingData(prev => ({ ...prev, durationHours: e.target.value }))}
                  className="input-field"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Estimated Cost</label>
                <div className="text-2xl font-bold text-primary">
                  ₹{(selectedSlot.pricePerHour * bookingData.durationHours * 1.18).toFixed(2)}
                  <span className="text-xs text-gray-500 font-normal ml-2">(incl. 18% GST)</span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes (Optional)</label>
                <input 
                  type="text" 
                  value={bookingData.notes}
                  onChange={(e) => setBookingData(prev => ({ ...prev, notes: e.target.value }))}
                  className="input-field"
                  placeholder="Any special requests?"
                />
              </div>
            </div>
            
            <div className="p-6 bg-gray-50 border-t border-gray-100 flex justify-end gap-3 rounded-b-xl">
              <button 
                onClick={() => setIsBookingModalOpen(false)}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={handleConfirmBooking}
                className="px-6 py-2 text-sm font-medium text-white bg-accent hover:bg-accent-dark rounded-lg transition-colors shadow-sm"
              >
                Confirm Booking
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SlotsPage;
