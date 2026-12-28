import express from 'express';
import * as orderController from '../controllers/order.controller.js';

const router = express.Router();

router.post('/', orderController.createOrder);
router.get('/:id', orderController.getOrder);
router.patch('/:id/status', orderController.updateOrderStatus);

export default router;
