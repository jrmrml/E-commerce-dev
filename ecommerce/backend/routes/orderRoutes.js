const express = require('express');
const router = express.Router();
const {
  addOrderItems, getOrderById, updateOrderToPaid,
  updateOrderToDelivered, getMyOrders, getOrders,
  submitPaymentReference, confirmPayment,
} = require('../controllers/orderController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/').post(protect, addOrderItems).get(protect, admin, getOrders);
router.get('/myorders', protect, getMyOrders);
router.route('/:id').get(protect, getOrderById);
router.route('/:id/pay').put(protect, updateOrderToPaid);
router.route('/:id/deliver').put(protect, admin, updateOrderToDelivered);
router.route('/:id/submitpayment').put(protect, submitPaymentReference);
router.route('/:id/confirmpayment').put(protect, admin, confirmPayment);

module.exports = router;
