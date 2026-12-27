const express = require('express');
const router = express.Router();
const Order = require('../models/order');
const { protect, staff } = require('../middleware/auth');

// Create new order
router.post('/', protect, async (req, res) => {
  try {
    const { items, totalAmount, orderType, deliveryAddress, paymentMethod } = req.body;

    const order = await Order.create({
      user: req.user._id,
      items,
      totalAmount,
      orderType,
      deliveryAddress,
      paymentMethod,
    });

    // Send real-time notifications
    const io = req.app.get('socketio');
    if (io) {
      // Notify all staff/admins about new order
      io.emit('new_order_notification', {
        orderId: order._id.toString(),
        orderNumber: order.orderNumber,
        customerName: req.user.name,
        userId: req.user._id.toString(),
        totalAmount: order.totalAmount,
        orderType: order.orderType,
        status: order.status,
        timestamp: order.createdAt
      });

      // Refresh customer's order list
      const customerRoom = `user_${req.user._id.toString()}`;
      io.to(customerRoom).emit('order_list_refresh', {
        orderId: order._id.toString(),
        type: 'new_order'
      });
    }

    res.status(201).json({ success: true, data: order });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// Get current user's orders
router.get('/', protect, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .populate('user', 'name email phone')
      .populate('items.menuItem', 'name price imageUrl')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: orders });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// Get all orders (staff/admin only)
router.get('/all', protect, staff, async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('user', 'name email phone')
      .populate('items.menuItem', 'name price imageUrl')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: orders });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// Update order status (staff/admin only)
router.put('/:id/status', protect, staff, async (req, res) => {
  try {
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    ).populate('user', 'name email phone');

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const io = req.app.get('socketio');
    if (io) {
      // Notify customer of status change
      const customerRoom = `user_${order.user._id.toString()}`;
      io.to(customerRoom).emit('order_status_update', {
        orderId: order._id.toString(),
        userId: order.user._id.toString(),
        status: order.status,
        orderNumber: order.orderNumber,
        customerName: order.user.name,
        timestamp: new Date()
      });

      // Refresh all staff dashboards
      io.emit('order_list_refresh', { orderId: order._id.toString() });
    }

    res.json({ success: true, data: order });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// Cancel order (customer or admin)
router.put('/:id/cancel', protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Only order owner or admin can cancel
    if (order.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    // Can't cancel already delivered or cancelled orders
    if (['delivered', 'cancelled'].includes(order.status)) {
      return res.status(400).json({ success: false, message: 'Cannot cancel this order' });
    }

    order.status = 'cancelled';
    await order.save();
    await order.populate('user', 'name email phone');

    const io = req.app.get('socketio');
    if (io) {
      const customerRoom = `user_${order.user._id.toString()}`;
      io.to(customerRoom).emit('order_status_update', {
        orderId: order._id.toString(),
        userId: order.user._id.toString(),
        status: order.status,
        orderNumber: order.orderNumber,
        customerName: order.user.name,
        timestamp: new Date()
      });

      io.emit('order_list_refresh', { orderId: order._id.toString() });
    }

    res.json({ success: true, data: order });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

module.exports = router;