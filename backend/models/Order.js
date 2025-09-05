const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  name: String,
  price: Number,
  image: String,
  quantity: Number
}, { _id: false });

const orderSchema = new mongoose.Schema({
  userId: String,
  userEmail: String,
  orderItems: [orderItemSchema],
  totalAmount: String,
  paymentStatus: String,
  paymentMethod: String,
  paymentId: String,
  orderId: String,
  status: {
    type: String,
    enum: ['Placed', 'Processing', 'Shipped', 'Delivered'],
    default: 'Placed'
  },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.models.Order || mongoose.model('Order', orderSchema);
