import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import slotService from '../../services/slotService';

const SlotFormModal = ({ isOpen, onClose, slot, onSave }) => {
  const isEditing = !!slot;
  
  const [formData, setFormData] = useState({
    slotNumber: '',
    floor: 'G',
    zone: 'A',
    slotType: 'CAR',
    pricePerHour: 50,
    description: '',
    status: 'AVAILABLE'
  });

  useEffect(() => {
    if (slot) {
      setFormData({
        slotNumber: slot.slotNumber,
        floor: slot.floor,
        zone: slot.zone,
        slotType: slot.slotType,
        pricePerHour: slot.pricePerHour,
        description: slot.description || '',
        status: slot.status
      });
    } else {
      setFormData({
        slotNumber: '',
        floor: 'G',
        zone: 'A',
        slotType: 'CAR',
        pricePerHour: 50,
        description: '',
        status: 'AVAILABLE'
      });
    }
  }, [slot, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const dataToSubmit = { ...formData, pricePerHour: parseFloat(formData.pricePerHour) };
      let res;
      if (isEditing) {
        res = await slotService.updateSlot(slot.id, dataToSubmit);
      } else {
        res = await slotService.createSlot(dataToSubmit);
      }
      
      if (res.success) {
        toast.success(res.message);
        onSave();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save slot');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex justify-center items-center p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-lg transform transition-all animate-fade-in relative">
        <div className="flex justify-between items-center p-6 border-b border-gray-100">
          <h3 className="text-xl font-heading font-semibold text-gray-900">
            {isEditing ? 'Edit Parking Slot' : 'Add New Slot'}
          </h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6">
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Slot Number</label>
              <input type="text" name="slotNumber" required value={formData.slotNumber} onChange={handleChange}
                className="input-field" placeholder="e.g. A-101" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Price per Hour (₹)</label>
              <input type="number" name="pricePerHour" required min="1" step="0.5" value={formData.pricePerHour} onChange={handleChange}
                className="input-field" placeholder="0.00" />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Floor</label>
              <input type="text" name="floor" required value={formData.floor} onChange={handleChange}
                className="input-field" placeholder="e.g. B1" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Zone</label>
              <input type="text" name="zone" required value={formData.zone} onChange={handleChange}
                className="input-field" placeholder="e.g. North" />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Vehicle Type</label>
              <select name="slotType" value={formData.slotType} onChange={handleChange} className="input-field pr-8">
                <option value="CAR">Car</option>
                <option value="BIKE">Bike</option>
                <option value="TRUCK">Truck</option>
              </select>
            </div>
            {isEditing && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select name="status" value={formData.status} onChange={handleChange} className="input-field pr-8">
                  <option value="AVAILABLE">Available</option>
                  <option value="MAINTENANCE">Maintenance</option>
                  <option value="BOOKED" disabled>Booked (Controlled by system)</option>
                </select>
              </div>
            )}
          </div>
          
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-1">Description (Optional)</label>
            <textarea name="description" value={formData.description} onChange={handleChange} rows="3"
              className="input-field" placeholder="Additional details..." />
          </div>
          
          <div className="flex justify-end gap-3">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors">
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 text-sm font-medium text-white bg-primary hover:bg-primary-light rounded-lg transition-colors shadow-sm">
              {isEditing ? 'Save Changes' : 'Create Slot'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SlotFormModal;
