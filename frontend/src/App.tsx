import { Routes, Route, Link } from 'react-router-dom';
import ProductList from './pages/ProductList';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import AdminDashboard from './pages/AdminDashboard';
import { ShoppingCart, Package, Settings } from 'lucide-react';

function App() {
  return (
    <div className="min-h-screen bg-background text-text-primary">
      <nav className="glass sticky top-0 z-50 px-6 py-4 flex justify-between items-center">
        <Link to="/" className="text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
          SmartCart
        </Link>
        <div className="flex gap-8 items-center">
          <Link to="/" className="hover:text-primary transition-colors flex items-center gap-2">
            <Package size={20} /> Products
          </Link>
          <Link to="/cart" className="hover:text-primary transition-colors flex items-center gap-2">
            <ShoppingCart size={20} /> Cart
          </Link>
          <Link to="/admin" className="hover:text-primary transition-colors flex items-center gap-2">
            <Settings size={20} /> Admin
          </Link>
        </div>
      </nav>

      <main className="container mx-auto px-6 py-12">
        <Routes>
          <Route path="/" element={<ProductList />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/admin" element={<AdminDashboard />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
