import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import bookingService from '../services/bookingService';
import paymentService from '../services/paymentService';
import PageLoader from '../components/common/PageLoader';

const Payment = () => {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    fetchBookingDetails();
  }, [bookingId]);

  const fetchBookingDetails = async () => {
    try {
      setLoading(true);
      const res = await bookingService.getBookingById(bookingId);
      if (res.success) {
        setBooking(res.data);
      }
    } catch (err) {
      toast.error('Failed to load booking details');
      navigate('/bookings');
    } finally {
      setLoading(false);
    }
  };

  const handlePayment = async () => {
    try {
      setProcessing(true);
      // Initiate payment to get the orderId
      const initRes = await paymentService.initiatePayment(bookingId);
      
      if (initRes.success) {
        // Verify payment directly with the mocked orderId
        const verifyData = {
          gatewayOrderId: initRes.data.gatewayOrderId || initRes.data.orderId,
          gatewayPaymentId: 'MOCK_PAYMENT_' + Math.random().toString(36).substring(7).toUpperCase(),
          gatewaySignature: 'MOCK_SIGNATURE'
        };
        
        const verifyRes = await paymentService.verifyPayment(verifyData);
        if (verifyRes.success) {
          toast.success('Payment successful! Your booking is confirmed.');
          navigate('/bookings');
        }
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Payment failed. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  if (loading) return <PageLoader />;
  if (!booking) return null;

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-white rounded-2xl shadow-premium w-full max-w-lg overflow-hidden">
        <div className="bg-primary p-8 text-white relative">
          <div className="relative z-10 text-center">
            <h1 className="text-3xl font-heading font-bold mb-2">Checkout</h1>
            <p className="opacity-80">Complete your payment to confirm booking</p>
          </div>
          {/* Subtle decoration */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-10 -mt-10 blur-2xl"></div>
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full -ml-8 -mb-8 blur-xl"></div>
        </div>

        <div className="p-8 space-y-8">
          {/* Booking Summary */}
          <div className="space-y-4">
            <div className="flex justify-between items-center pb-4 border-b border-gray-100">
              <div>
                <p className="text-sm text-gray-500 uppercase tracking-wider font-semibold">Booking Reference</p>
                <p className="text-lg font-bold text-gray-900">{booking.bookingRef}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-500 uppercase tracking-wider font-semibold">Slot</p>
                <p className="text-lg font-bold text-gray-900">{booking.slot.slotNumber}</p>
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <div className="flex justify-between text-gray-600">
                <span>Parking Base Fee</span>
                <span className="font-medium text-gray-900">₹{booking.baseAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>GST (18%)</span>
                <span className="font-medium text-gray-900">₹{booking.taxAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center pt-4 border-t border-gray-100 mt-2">
                <span className="text-xl font-bold text-gray-900">Total Amount</span>
                <span className="text-3xl font-bold text-primary">₹{booking.totalAmount.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Simplified Payment Options (Mocked) */}
          <div className="space-y-4 pt-4 border-t border-gray-100">
            <label className="block text-sm font-bold text-gray-700 mb-4">Select Payment Method</label>
            <div className="grid grid-cols-1 gap-4">
              <div className="border-2 border-primary bg-primary/5 rounded-xl p-4 flex items-center gap-4 cursor-pointer transition-all">
                <div className="w-12 h-12 bg-primary/10 text-primary rounded-full flex items-center justify-center">
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                  </svg>
                </div>
                <div>
                  <p className="font-bold text-gray-900">Secure Payment</p>
                  <p className="text-sm text-gray-500">Fast & simple transaction</p>
                </div>
                <div className="ml-auto">
                  <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center">
                    <div className="w-2 h-2 rounded-full bg-white"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <button
            onClick={handlePayment}
            disabled={processing}
            className={`w-full py-4 rounded-xl text-white font-bold text-lg shadow-lg transform transition-all active:scale-[0.98] ${
              processing 
                ? 'bg-gray-400 cursor-not-allowed' 
                : 'bg-accent hover:bg-accent-dark hover:shadow-xl'
            }`}
          >
            {processing ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Processing...
              </span>
            ) : (
              `Pay ₹${booking.totalAmount.toFixed(2)}`
            )}
          </button>
          
          <p className="text-center text-xs text-gray-400 px-4">
            By clicking Pay Now, you agree to our terms of service and refund policy. 
            This is a secure 256-bit encrypted transaction.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Payment;
