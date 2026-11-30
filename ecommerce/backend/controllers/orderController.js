const asyncHandler = require('express-async-handler');
const Order = require('../models/orderModel');
const Product = require('../models/productModel');

// @desc    Create new order
// @route   POST /api/orders
const addOrderItems = asyncHandler(async (req, res) => {
  if (req.user.isAdmin) {
    res.status(403);
    throw new Error('Admins cannot place orders');
  }
  const { orderItems, shippingAddress, paymentMethod, itemsPrice, taxPrice, shippingPrice, totalPrice } = req.body;

  if (!orderItems || orderItems.length === 0) {
    res.status(400);
    throw new Error('No order items');
  }

  // Reserve stock atomically: each decrement only succeeds if enough stock remains.
  const reserved = [];
  try {
    for (const item of orderItems) {
      const qty = Number(item.qty);
      if (!Number.isInteger(qty) || qty < 1) {
        res.status(400);
        throw new Error(`Invalid quantity for "${item.name}"`);
      }

      const updated = await Product.findOneAndUpdate(
        { _id: item.product, countInStock: { $gte: qty } },
        { $inc: { countInStock: -qty } }
      );
      if (!updated) {
        res.status(400);
        throw new Error(`Not enough stock for "${item.name}"`);
      }
      reserved.push({ id: item.product, qty });
    }

    const order = new Order({
      orderItems,
      user: req.user._id,
      shippingAddress,
      paymentMethod,
      itemsPrice,
      taxPrice,
      shippingPrice,
      totalPrice,
    });
    const created = await order.save();
    res.status(201).json(created);
  } catch (err) {
    // Put back any stock already reserved for this failed order.
    await Promise.all(
      reserved.map((r) => Product.updateOne({ _id: r.id }, { $inc: { countInStock: r.qty } }))
    );
    throw err;
  }
});

// @desc    Get order by ID (owner or admin only)
// @route   GET /api/orders/:id
const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email');
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }
  const isOwner = order.user && order.user._id.toString() === req.user._id.toString();
  if (!isOwner && !req.user.isAdmin) {
    res.status(403);
    throw new Error('Not authorized to view this order');
  }
  res.json(order);
});

// @desc    Customer submits payment reference
// @route   PUT /api/orders/:id/submitpayment
const submitPaymentReference = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) { res.status(404); throw new Error('Order not found'); }
  if (order.isPaid) { res.status(400); throw new Error('Order is already paid'); }
  const { reference } = req.body;
  if (!reference || !reference.trim()) { res.status(400); throw new Error('Reference number is required'); }
  order.paymentPending = true;
  order.paymentReference = reference.trim();
  const updated = await order.save();
  res.json(updated);
});

// @desc    Admin confirms payment
// @route   PUT /api/orders/:id/confirmpayment
const confirmPayment = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) { res.status(404); throw new Error('Order not found'); }
  order.isPaid = true;
  order.paidAt = Date.now();
  order.paymentPending = false;
  order.paymentResult = {
    id: order.paymentReference || (order.paymentMethod === 'CashOnDelivery' ? 'COD' : ''),
    status: 'CONFIRMED',
    update_time: new Date().toISOString(),
  };
  const updated = await order.save();
  res.json(updated);
});

// @desc    Update order to paid
// @route   PUT /api/orders/:id/pay
const updateOrderToPaid = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (order) {
    order.isPaid = true;
    order.paidAt = Date.now();
    order.paymentResult = {
      id: req.body.id,
      status: req.body.status,
      update_time: req.body.update_time,
      email_address: req.body.payer?.email_address,
    };
    const updated = await order.save();
    res.json(updated);
  } else {
    res.status(404);
    throw new Error('Order not found');
  }
});

// @desc    Update order to delivered (Admin)
//          Cash on Delivery orders are marked paid at the same time (cash collected on delivery).
// @route   PUT /api/orders/:id/deliver
const updateOrderToDelivered = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (order) {
    order.isDelivered = true;
    order.deliveredAt = Date.now();

    if (order.paymentMethod === 'CashOnDelivery' && !order.isPaid) {
      order.isPaid = true;
      order.paidAt = Date.now();
      order.paymentPending = false;
      order.paymentResult = {
        id: 'COD',
        status: 'COLLECTED',
        update_time: new Date().toISOString(),
      };
    }

    const updated = await order.save();
    res.json(updated);
  } else {
    res.status(404);
    throw new Error('Order not found');
  }
});

// @desc    Get logged in user orders
// @route   GET /api/orders/myorders
const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json(orders);
});

// @desc    Get all orders (Admin)
// @route   GET /api/orders
const getOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({}).populate('user', 'id name').sort({ createdAt: -1 });
  res.json(orders);
});

module.exports = {
  addOrderItems,
  getOrderById,
  updateOrderToPaid,
  updateOrderToDelivered,
  getMyOrders,
  getOrders,
  submitPaymentReference,
  confirmPayment,
};