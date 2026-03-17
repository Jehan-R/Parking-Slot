import api from '../api/axios';

const paymentService = {
  initiatePayment: async (bookingId) => {
    const response = await api.post(`/payments/initiate?bookingId=${bookingId}`);
    return response.data;
  },

  verifyPayment: async (data) => {
    const response = await api.post('/payments/verify', data);
    return response.data;
  },

  getMyPayments: async () => {
    const response = await api.get('/payments/my');
    return response.data;
  },

  initiateRefund: async (bookingId) => {
    const response = await api.post(`/payments/refund/${bookingId}`);
    return response.data;
  }
};

export default paymentService;
