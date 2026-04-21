import Order from '../models/Order';
import Product from '../models/Product';
import Cart from '../models/Cart';
import { redisClient } from '../config/db';
import { reservationQueue } from '../config/bullmq';
import mongoose from 'mongoose';

export class CheckoutService {
  static async checkout(userId: string) {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      const cart = await Cart.findOne({ userId }).populate('items.productId');
      if (!cart || cart.items.length === 0) {
        throw new Error('Cart is empty');
      }

      let totalAmount = 0;
      const orderItems = [];

      for (const item of cart.items) {
        const product = item.productId as any;
        const reservationKey = `reservation:${userId}:${product._id}`;
        
        // Validate reservation exists in Redis
        const reservedQuantity = await redisClient.get(reservationKey);
        if (!reservedQuantity || parseInt(reservedQuantity) < item.quantity) {
          throw new Error(`Reservation for ${product.name} has expired or is invalid`);
        }

        // Permanent deduction in MongoDB
        product.stock -= item.quantity;
        await product.save({ session });

        totalAmount += product.price * item.quantity;
        orderItems.push({
          productId: product._id,
          name: product.name,
          quantity: item.quantity,
          price: product.price
        });

        // Cleanup Redis
        await redisClient.del(reservationKey);
        const job = await reservationQueue.getJob(`expire:${userId}:${product._id}`);
        if (job) await job.remove();
      }

      // Create Order
      const order = new Order({
        userId,
        items: orderItems,
        totalAmount,
        status: 'completed'
      });
      await order.save({ session });

      // Clear Cart
      cart.items = [];
      await cart.save({ session });

      await session.commitTransaction();
      return order;
    } catch (error) {
      await session.abortTransaction();
      throw error;
    } finally {
      session.endSession();
    }
  }
}
