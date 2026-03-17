import api from '../api/axios';

const vehicleService = {
  getMyVehicles: async () => {
    const response = await api.get('/vehicles');
    return response.data;
  },

  addVehicle: async (data) => {
    const response = await api.post('/vehicles', data);
    return response.data;
  },

  updateVehicle: async (id, data) => {
    const response = await api.put(`/vehicles/${id}`, data);
    return response.data;
  },

  deleteVehicle: async (id) => {
    const response = await api.delete(`/vehicles/${id}`);
    return response.data;
  },

  setDefault: async (id) => {
    const response = await api.patch(`/vehicles/${id}/default`);
    return response.data;
  }
};

export default vehicleService;
