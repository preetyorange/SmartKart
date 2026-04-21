import { Request, Response } from 'express';
import { CheckoutService } from '../services/checkout.service';

export class CheckoutController {
  static async checkout(req: Request, res: Response) {
    try {
      const userId = req.headers['user-id'] as string || 'default-user';
      const order = await CheckoutService.checkout(userId);
      res.json(order);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }
}
