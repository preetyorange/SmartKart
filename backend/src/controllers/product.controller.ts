import { Request, Response } from 'express';
import { ProductService } from '../services/product.service';

export class ProductController {
  static async listProducts(req: Request, res: Response) {
    try {
      const products = await ProductService.listProducts();
      res.json(products);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  static async updateStock(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { stock } = req.body;
      const product = await ProductService.updateStock(id, stock);
      res.json(product);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }
}
