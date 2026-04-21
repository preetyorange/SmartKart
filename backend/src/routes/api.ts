import { Router } from 'express';
import { CartController } from '../controllers/cart.controller';
import { ProductController } from '../controllers/product.controller';
import { CheckoutController } from '../controllers/checkout.controller';

const router = Router();

// Product routes
router.get('/products', ProductController.listProducts);
router.patch('/products/:id', ProductController.updateStock);

// Cart routes
router.get('/cart', CartController.getCart);
router.post('/cart/add', CartController.addToCart);
router.delete('/cart/remove', CartController.removeFromCart);

// Checkout routes
router.post('/checkout', CheckoutController.checkout);

export default router;
