import Product from '../models/Product';
import { redisClient } from '../config/db';

export class ProductService {
  static async listProducts() {
    return await Product.find();
  }

  static async updateStock(productId: string, stock: number) {
    const product = await Product.findByIdAndUpdate(productId, { stock }, { new: true });
    if (product) {
      // Sync to Redis
      await redisClient.set(`stock:${productId}`, stock.toString());
    }
    return product;
  }

  static async getProductStock(productId: string) {
    const redisStock = await redisClient.get(`stock:${productId}`);
    if (redisStock !== null) return parseInt(redisStock);
    
    const product = await Product.findById(productId);
    return product?.stock || 0;
  }
}
