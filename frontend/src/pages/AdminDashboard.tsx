import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useSocket } from '../context/SocketContext';
import { RefreshCw, Save, Database } from 'lucide-react';
import { motion } from 'framer-motion';

interface Product {
  _id: string;
  name: string;
  price: number;
  stock: number;
}

const AdminDashboard: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newStock, setNewStock] = useState<number>(0);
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
      socket.on('stock_updated', fetchProducts);
    }
    return () => {
      if (socket) socket.off('stock_updated');
    };
  }, [socket]);

  const updateStock = async (id: string) => {
    try {
      await api.patch(`/products/${id}`, { stock: newStock });
      setEditingId(null);
      fetchProducts();
    } catch (error) {
      console.error('Error updating stock:', error);
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-10">
        <h1 className="text-4xl font-bold flex items-center gap-4">
          <Database className="text-primary" /> Inventory Management
        </h1>
        <button 
          onClick={fetchProducts}
          className="p-3 bg-surface hover:bg-gray-700 rounded-full transition-all"
        >
          <RefreshCw size={24} />
        </button>
      </div>

      <div className="glass rounded-3xl overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-surface/50 border-b border-white/5">
            <tr>
              <th className="px-8 py-5 font-semibold text-text-secondary uppercase text-xs tracking-widest">Product Name</th>
              <th className="px-8 py-5 font-semibold text-text-secondary uppercase text-xs tracking-widest">Current Stock</th>
              <th className="px-8 py-5 font-semibold text-text-secondary uppercase text-xs tracking-widest text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {products.map((product) => (
              <motion.tr 
                key={product._id}
                layout
                className="hover:bg-white/5 transition-colors"
              >
                <td className="px-8 py-6 font-medium">{product.name}</td>
                <td className="px-8 py-6">
                  {editingId === product._id ? (
                    <input
                      type="number"
                      value={newStock}
                      onChange={(e) => setNewStock(parseInt(e.target.value))}
                      className="bg-background border border-white/10 rounded-lg px-4 py-2 w-24 focus:outline-none focus:border-primary"
                    />
                  ) : (
                    <span className={`font-mono font-bold ${product.stock < 5 ? 'text-accent' : 'text-primary'}`}>
                      {product.stock}
                    </span>
                  )}
                </td>
                <td className="px-8 py-6 text-right">
                  {editingId === product._id ? (
                    <button
                      onClick={() => updateStock(product._id)}
                      className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 float-right"
                    >
                      <Save size={18} /> Save
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        setEditingId(product._id);
                        setNewStock(product.stock);
                      }}
                      className="text-primary hover:text-secondary font-semibold"
                    >
                      Edit Stock
                    </button>
                  )}
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminDashboard;
