import api from '../api/axios';

const slotService = {
  getAllSlots: async (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.status) params.append('status', filters.status);
    if (filters.type) params.append('type', filters.type);
    if (filters.zone) params.append('zone', filters.zone);
    if (filters.search) params.append('search', filters.search);
    
    const response = await api.get(`/slots?${params.toString()}`);
    return response.data;
  },

  getSlotById: async (id) => {
    const response = await api.get(`/slots/${id}`);
    return response.data;
  },

  createSlot: async (data) => {
    const response = await api.post('/slots', data);
    return response.data;
  },

  updateSlot: async (id, data) => {
    const response = await api.put(`/slots/${id}`, data);
    return response.data;
  },

  deleteSlot: async (id) => {
    const response = await api.delete(`/slots/${id}`);
    return response.data;
  },

  updateSlotStatus: async (id, status) => {
    const response = await api.patch(`/slots/${id}/status`, { status });
    return response.data;
  }
};

export default slotService;
