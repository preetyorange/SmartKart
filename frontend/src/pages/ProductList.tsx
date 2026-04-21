import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useSocket } from '../context/SocketContext';
import { ShoppingCart } from 'lucide-react';
import { motion } from 'framer-motion';

interface Product {
  _id: string;
  name: string;
  price: number;
  stock: number;
}

const ProductList: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const { socket } = useSocket();

  const fetchProducts = async () => {
    try {
      const response = await api.get('/products');
      setProducts(response.data);
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  useEffect(() => {
    fetchProducts();

    if (socket) {
      socket.on('stock_updated', () => {
        fetchProducts();
      });
    }

    return () => {
      if (socket) socket.off('stock_updated');
    };
  }, [socket]);

  const addToCart = async (productId: string) => {
    try {
      await api.post('/cart/add', { productId, quantity: 1 });
      alert('Added to cart! Reservation started for 5 minutes.');
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to add to cart');
    }
  };

  return (
    <div>
      <h1 className="text-4xl font-bold mb-8">Available Products</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {products.map((product) => (
          <motion.div 
            key={product._id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card p-6 rounded-2xl flex flex-col justify-between"
          >
            <div>
              <h2 className="text-2xl font-semibold mb-2">{product.name}</h2>
              <p className="text-text-secondary text-lg mb-4">${product.price.toFixed(2)}</p>
              <div className="flex items-center gap-2 mb-6">
                <span className={`px-3 py-1 rounded-full text-sm ${product.stock > 0 ? 'bg-primary/20 text-primary' : 'bg-accent/20 text-accent'}`}>
                  {product.stock > 0 ? `${product.stock} in stock` : 'Out of Stock'}
                </span>
              </div>
            </div>
            <button
              onClick={() => addToCart(product._id)}
              disabled={product.stock <= 0}
              className="w-full bg-primary hover:bg-secondary disabled:bg-gray-700 disabled:cursor-not-allowed text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-all"
            >
              <ShoppingCart size={20} /> Add to Cart
            </button>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default ProductList;
