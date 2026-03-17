import api from '../api/axios';

const bookingService = {
  createBooking: async (data) => {
    const response = await api.post('/bookings', data);
    return response.data;
  },

  getMyBookings: async (page = 0, status = 'ALL') => {
    const response = await api.get(`/bookings/my?page=${page}&status=${status}`);
    return response.data;
  },

  getBookingById: async (id) => {
    const response = await api.get(`/bookings/${id}`);
    return response.data;
  },

  cancelBooking: async (id) => {
    const response = await api.patch(`/bookings/${id}/cancel`);
    return response.data;
  },

  getAllBookings: async (page = 0, status = 'ALL', search = '') => {
    const response = await api.get(`/bookings?page=${page}&status=${status}&search=${search}`);
    return response.data;
  },

  checkIn: async (id) => {
    const response = await api.patch(`/bookings/${id}/checkin`);
    return response.data;
  },

  checkOut: async (id) => {
    const response = await api.patch(`/bookings/${id}/checkout`);
    return response.data;
  }
};

export default bookingService;
