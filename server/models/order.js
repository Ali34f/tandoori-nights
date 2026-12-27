const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    orderNumber: {
      type: String,
      unique: true,
    },
    items: [
      {
        menuItem: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'MenuItem',
        },
        name: String,
        quantity: {
          type: Number,
          required: true,
          min: 1,
        },
        price: Number,
        subtotal: Number,
      },
    ],
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    status: {
      type: String,
      enum: [
        'pending',
        'confirmed',
        'preparing',
        'ready',
        'out_for_delivery',
        'delivered',
        'cancelled',
      ],
      default: 'pending',
    },
    orderType: {
      type: String,
      enum: ['delivery', 'takeaway'],
      required: true,
    },
    deliveryAddress: {
      street: String,
      city: String,
      postcode: String,
      instructions: String,
    },
    paymentMethod: {
      type: String,
      enum: ['cash', 'card'],
      required: true,
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'failed'],
      default: 'pending',
    },
  },
  {
    timestamps: true,
  }
);

// Auto-generate unique order numbers in format ORD00001, ORD00002, etc.
orderSchema.pre('save', async function (next) {
  if (!this.orderNumber) {
    try {
      const lastOrder = await mongoose.model('Order')
        .findOne({}, { orderNumber: 1 })
        .sort({ orderNumber: -1 })
        .lean();

      let nextNumber = 1;
      if (lastOrder && lastOrder.orderNumber) {
        const lastNumber = parseInt(lastOrder.orderNumber.replace('ORD', ''));
        nextNumber = lastNumber + 1;
      }

      this.orderNumber = `ORD${String(nextNumber).padStart(5, '0')}`;
    } catch (error) {
      // Fallback to timestamp if sequential numbering fails
      const timestamp = Date.now().toString().slice(-5);
      this.orderNumber = `ORD${timestamp}`;
    }
  }
  next();
});

module.exports = mongoose.model('Order', orderSchema);

