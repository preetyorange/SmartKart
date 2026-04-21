import Cart from '../models/Cart';
import { ReservationService } from './reservation.service';
import { redisClient } from '../config/db';
import mongoose from 'mongoose';

export class CartService {
  static async getCart(userId: string) {
    const cart = await Cart.findOne({ userId }).populate('items.productId');
    if (!cart) return null;

    // Get TTL for each item from Redis
    const itemsWithTTL = await Promise.all(cart.items.map(async (item: any) => {
      const productId = item.productId._id.toString();
      const ttl = await redisClient.ttl(`reservation:${userId}:${productId}`);
      return {
        ...item.toObject(),
        ttl: ttl > 0 ? ttl : 0
      };
    }));

    return {
      ...cart.toObject(),
      items: itemsWithTTL
    };
  }

  static async addToCart(userId: string, productId: string, quantity: number) {
    // 1. Try to reserve in Redis
    const reserved = await ReservationService.reserveStock(userId, productId, quantity);
    
    if (!reserved) {
      throw new Error('Product is out of stock or reservation failed');
    }

    // 2. Update MongoDB Cart
    let cart = await Cart.findOne({ userId });
    if (!cart) {
      cart = new Cart({ userId, items: [] });
    }

    const itemIndex = cart.items.findIndex(item => item.productId.toString() === productId);
    if (itemIndex > -1) {
      cart.items[itemIndex].quantity += quantity;
    } else {
      cart.items.push({ productId: new mongoose.Types.ObjectId(productId), quantity });
    }

    await cart.save();
    return cart;
  }

  static async removeFromCart(userId: string, productId: string) {
    const cart = await Cart.findOne({ userId });
    if (!cart) return null;

    const itemIndex = cart.items.findIndex(item => item.productId.toString() === productId);
    if (itemIndex > -1) {
      const quantity = cart.items[itemIndex].quantity;
      cart.items.splice(itemIndex, 1);
      await cart.save();

      // Release Redis stock
      await ReservationService.releaseStock(userId, productId, quantity);
    }
    return cart;
  }
}
