import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useSocket } from '../context/SocketContext';
import { Trash2, CreditCard, AlertTriangle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import CountdownTimer from '../components/CountdownTimer';
import { motion, AnimatePresence } from 'framer-motion';

interface CartItem {
  productId: {
    _id: string;
    name: string;
    price: number;
  };
  quantity: number;
  ttl: number;
}

const CartPage: React.FC = () => {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const { socket } = useSocket();
  const navigate = useNavigate();

  const fetchCart = async () => {
    try {
      const response = await api.get('/cart');
      if (response.data) {
        setCartItems(response.data.items);
      }
    } catch (error) {
      console.error('Error fetching cart:', error);
    }
  };

  useEffect(() => {
    fetchCart();

    if (socket) {
      socket.on('reservation_expired', () => {
        fetchCart();
      });
    }

    return () => {
      if (socket) socket.off('reservation_expired');
    };
  }, [socket]);

  const removeItem = async (productId: string) => {
    try {
      await api.delete('/cart/remove', { data: { productId } });
      fetchCart();
    } catch (error) {
      console.error('Error removing item:', error);
    }
  };

  const total = cartItems.reduce((acc, item) => acc + item.productId.price * item.quantity, 0);

  if (cartItems.length === 0) {
    return (
      <div className="text-center py-20">
        <h2 className="text-3xl font-bold mb-4">Your cart is empty</h2>
        <p className="text-text-secondary mb-8">Go back to products and reserve some items!</p>
        <button 
          onClick={() => navigate('/')}
          className="bg-primary hover:bg-secondary text-white px-8 py-3 rounded-xl transition-all"
        >
          Browse Products
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-4xl font-bold mb-10">Your Cart</h1>
      
      <div className="grid gap-6">
        <AnimatePresence>
          {cartItems.map((item) => (
            <motion.div
              key={item.productId._id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="glass-card p-6 rounded-2xl flex flex-col md:flex-row justify-between items-center gap-4"
            >
              <div className="flex-1">
                <h3 className="text-xl font-semibold mb-1">{item.productId.name}</h3>
                <p className="text-text-secondary">${item.productId.price.toFixed(2)} x {item.quantity}</p>
              </div>

              <div className="flex items-center gap-8">
                {item.ttl > 0 ? (
                  <div className="flex flex-col items-end">
                    <span className="text-xs text-text-secondary uppercase tracking-wider mb-1">Reservation ends in</span>
                    <CountdownTimer 
                      initialSeconds={item.ttl} 
                      onExpire={() => {
                        console.log('Expired');
                        fetchCart();
                      }} 
                    />
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-accent">
                    <AlertTriangle size={18} />
                    <span className="text-sm font-semibold">Expired</span>
                  </div>
                )}

                <button 
                  onClick={() => removeItem(item.productId._id)}
                  className="p-3 rounded-full hover:bg-accent/10 text-text-secondary hover:text-accent transition-all"
                >
                  <Trash2 size={20} />
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div className="mt-12 glass p-8 rounded-2xl flex flex-col md:flex-row justify-between items-center gap-6">
        <div>
          <p className="text-text-secondary text-lg">Total Amount</p>
          <p className="text-4xl font-bold text-primary">${total.toFixed(2)}</p>
        </div>
        <button
          onClick={() => navigate('/checkout')}
          className="w-full md:w-auto bg-gradient-to-r from-primary to-secondary text-white px-10 py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-3 hover:shadow-lg hover:shadow-primary/20 transition-all"
        >
          <CreditCard size={24} /> Proceed to Checkout
        </button>
      </div>
    </div>
  );
};

export default CartPage;
