import { Router } from 'express';
import { getProducts, createProduct, updateProduct } from '../controllers/products';
import { createOrder, getOrders, getOrder } from '../controllers/orders';

const router = Router();

// Products
router.get('/products', getProducts);
router.post('/products', createProduct);
router.patch('/products/:id', updateProduct);

// Orders
router.post('/orders', createOrder);
router.get('/orders', getOrders);
router.get('/orders/:id', getOrder);

export default router;
