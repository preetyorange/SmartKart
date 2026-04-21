import { Request, Response } from 'express';
import { CartService } from '../services/cart.service';

export class CartController {
  static async getCart(req: Request, res: Response) {
    try {
      const userId = req.headers['user-id'] as string || 'default-user'; // Mock user
      const cart = await CartService.getCart(userId);
      res.json(cart);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  static async addToCart(req: Request, res: Response) {
    try {
      const userId = req.headers['user-id'] as string || 'default-user';
      const { productId, quantity } = req.body;
      const cart = await CartService.addToCart(userId, productId, quantity);
      res.json(cart);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  static async removeFromCart(req: Request, res: Response) {
    try {
      const userId = req.headers['user-id'] as string || 'default-user';
      const { productId } = req.body;
      const cart = await CartService.removeFromCart(userId, productId);
      res.json(cart);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }
}
