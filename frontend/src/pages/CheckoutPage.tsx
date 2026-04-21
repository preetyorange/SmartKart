import React, { useState } from 'react';
import api from '../services/api';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

const CheckoutPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleCheckout = async () => {
    setLoading(true);
    setError(null);
    try {
      await api.post('/checkout');
      setSuccess(true);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Checkout failed');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="bg-green-500/20 text-green-500 p-6 rounded-full mb-8"
        >
          <CheckCircle size={80} />
        </motion.div>
        <h1 className="text-4xl font-bold mb-4">Order Successful!</h1>
        <p className="text-text-secondary text-xl mb-10">Thank you for your purchase. Your stock has been permanently updated.</p>
        <button 
          onClick={() => navigate('/')}
          className="bg-primary hover:bg-secondary text-white px-10 py-4 rounded-xl font-bold transition-all"
        >
          Return to Shop
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto text-center py-12">
      <h1 className="text-4xl font-bold mb-6">Finalize Your Order</h1>
      <p className="text-text-secondary text-xl mb-12">
        Please confirm your order. Items in your cart are currently reserved and will be permanently deducted from inventory upon confirmation.
      </p>

      {error && (
        <div className="bg-accent/10 border border-accent/20 text-accent p-4 rounded-xl mb-8 flex items-center gap-3 justify-center">
          <AlertCircle size={20} />
          <span>{error}</span>
        </div>
      )}

      <div className="glass p-10 rounded-3xl">
        <button
          onClick={handleCheckout}
          disabled={loading}
          className="w-full bg-gradient-to-r from-primary to-secondary text-white px-10 py-5 rounded-2xl font-bold text-xl flex items-center justify-center gap-3 hover:shadow-xl hover:shadow-primary/30 transition-all disabled:opacity-50"
        >
          {loading ? (
            <>
              <Loader2 className="animate-spin" size={24} /> Processing...
            </>
          ) : (
            'Confirm & Pay'
          )}
        </button>
        <p className="mt-6 text-sm text-text-secondary">
          By clicking "Confirm & Pay", you agree to our terms of service and acknowledge that reserved items will be released if not finalized within the time limit.
        </p>
      </div>
    </div>
  );
};

export default CheckoutPage;
