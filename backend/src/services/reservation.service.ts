import { redisClient } from '../config/db';
import { reservationQueue } from '../config/bullmq';
import Product from '../models/Product';
import { Server } from 'socket.io';

export class ReservationService {
  private static io: Server;

  static setIO(io: Server) {
    this.io = io;
  }

  /**
   * Sync MongoDB stock to Redis if not already present
   */
  static async syncStockToRedis(productId: string) {
    const redisKey = `stock:${productId}`;
    const exists = await redisClient.exists(redisKey);
    
    if (!exists) {
      const product = await Product.findById(productId);
      if (product) {
        await redisClient.set(redisKey, product.stock.toString());
      }
    }
  }

  /**
   * Reserve stock in Redis atomically
   */
  static async reserveStock(userId: string, productId: string, quantity: number) {
    const stockKey = `stock:${productId}`;
    const reservationKey = `reservation:${userId}:${productId}`;
    const ttl = 300; // 5 minutes

    await this.syncStockToRedis(productId);

    // Atomic check and decrement using Lua script
    const script = `
      local stock = tonumber(redis.call('get', KEYS[1]))
      local quantity = tonumber(ARGV[1])
      if stock and stock >= quantity then
        redis.call('decrby', KEYS[1], quantity)
        redis.call('setex', KEYS[2], ARGV[2], quantity)
        return 1
      else
        return 0
      end
    `;

    const result = await redisClient.eval(script, {
      keys: [stockKey, reservationKey],
      arguments: [quantity.toString(), ttl.toString()]
    });

    if (result === 1) {
      // Schedule BullMQ job for expiry
      await reservationQueue.add(
        'expire-reservation',
        { userId, productId, quantity },
        { delay: ttl * 1000, jobId: `expire:${userId}:${productId}` }
      );

      this.io.emit('stock_updated', { productId });
      this.io.emit('reservation_created', { userId, productId, quantity });
      return true;
    }

    return false;
  }

  /**
   * Release stock back to Redis
   */
  static async releaseStock(userId: string, productId: string, quantity: number) {
    const stockKey = `stock:${productId}`;
    const reservationKey = `reservation:${userId}:${productId}`;

    // Remove from Redis and increment stock
    const exists = await redisClient.exists(reservationKey);
    if (exists) {
      await redisClient.del(reservationKey);
      await redisClient.incrBy(stockKey, quantity);
      
      // Remove from BullMQ queue if it hasn't run yet
      const job = await reservationQueue.getJob(`expire:${userId}:${productId}`);
      if (job) await job.remove();

      this.io.emit('stock_updated', { productId });
      return true;
    }
    return false;
  }

  /**
   * Restore stock to MongoDB (finalized or expired)
   */
  static async restoreStockOnExpiry(userId: string, productId: string, quantity: number) {
    const reservationKey = `reservation:${userId}:${productId}`;
    
    // If reservation still exists in Redis, it means it just expired (or worker picked it up)
    const exists = await redisClient.exists(reservationKey);
    if (exists) {
      await redisClient.del(reservationKey);
      await redisClient.incrBy(`stock:${productId}`, quantity);
      
      this.io.emit('stock_updated', { productId });
      this.io.emit('reservation_expired', { userId, productId });
      console.log(`Reservation expired for user ${userId}, product ${productId}. Stock restored.`);
    }
  }
}
