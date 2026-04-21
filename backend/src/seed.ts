import mongoose from 'mongoose';
import Product from './models/Product';
import User from './models/User';
import { connectDB } from './config/db';

const seed = async () => {
  await connectDB();

  await Product.deleteMany({});
  await User.deleteMany({});

  const products = [
    { name: 'Wireless Headphones', price: 99.99, stock: 10 },
    { name: 'Smart Watch', price: 199.99, stock: 5 },
    { name: 'Gaming Mouse', price: 49.99, stock: 20 },
    { name: 'Mechanical Keyboard', price: 129.99, stock: 8 },
    { name: 'UltraWide Monitor', price: 499.99, stock: 3 },
  ];

  await Product.insertMany(products);

  const user = new User({ name: 'John Doe', email: 'john@example.com' });
  await user.save();

  console.log('Database seeded successfully');
  process.exit();
};

seed();
