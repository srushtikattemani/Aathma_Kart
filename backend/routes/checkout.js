require('dotenv').config();
const express = require('express');
const razorpay = require('razorpay');
const router = express.Router();
const path = require('path');
const UserInfo = require('../models/Information'); // your Mongoose model
const Order = require('../models/Order')


var instance = new razorpay({
  key_id: process.env.RAZOR_ID,
  key_secret: process.env.RAZOR_KEY
})

// GET checkout page
router.get('/checkout', (req, res) => {
  res.sendFile(path.join(__dirname, '../../frontend/views/checkout.html'));
});

// POST save address and store in MongoDB
const generateOrderId = () => {
  const timestamp = Date.now().toString();
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `ORD-${timestamp}-${random}`;
};

router.post('/save-address', async (req, res) => {
  const data = req.body;
  if (!data) return res.status(400).json({ message: 'No data received' });

  try {
    // 1. Save user info (upsert)
    let userInfo = await UserInfo.findOneAndUpdate(
      { email: data.email },
      {
        firstname: data.firstname,
        lastname: data.lastname,
        company: data.company,
        address: data.address,
        apartment: data.apartment,
        city: data.city,
        state: data.state,
        pincode: data.pincode,
        phoneNumber: data.phoneNumber,
        email: data.email
      },
      { new: true, upsert: true }
    );

    // 2. Create order
    const newOrder = await Order.create({
      userId: userInfo._id,
      userEmail: userInfo.email,
      orderItems: data.orderItems,
      totalAmount: data.totalAmount,
      paymentStatus: data.paymentMethod === 'COD' ? 'pending' : 'paid',
      paymentMethod: data.paymentMethod,
      paymentId: data.paymentId || null,
      orderId: generateOrderId()
    });

    res.status(200).json({
      message: 'Order saved successfully',
      userId: userInfo._id,
      orderId: newOrder.orderId
    });

  } catch (err) {
    console.error('Error saving order:', err);
    res.status(500).json({ message: 'Failed to save order', error: err.message });
  }
});


//Razorpay logic handler
router.post('/create-order',(req,res)=>{
  const {amount} = req.body;

  if(!amount)
    return res.status(400).json({message: "No amount specified"})
  
  const options = {
    amount: amount * 100,
    currency: "INR"
  }

  instance.orders.create(options, (err,order)=>{
    if(err){
      console.log(err)
      return res.status(500).send('Payment initiation failed')
    }
    res.json(order)
    console.log(order)
  });
});

router.get('/completed',(req,res)=>{
  res.sendFile(path.join(__dirname, '../../frontend/views/completed.html'));
});

// Get order details by orderId
router.get('/order-details/:orderId', async (req, res) => {
  const { orderId } = req.params;

  try {
    const order = await Order.findOne({ orderId }).lean();

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Populate user details from userId
    const user = await UserInfo.findById(order.userId).lean();

    if (!user) {
      return res.status(404).json({ message: 'User not found for this order' });
    }

    res.status(200).json({
      ...order,
      user
    });

  } catch (err) {
    console.error('Error fetching order:', err);
    res.status(500).json({ message: 'Failed to fetch order', error: err.message });
  }
});

router.get('/api/order-status/:orderId', async (req, res) => {
  const { orderId } = req.params;

  try {
    const order = await Order.findOne({ orderId: orderId.trim() });
    if (!order) return res.status(404).json({ message: 'Order not found' });

    res.status(200).json({ status: order.status });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching order status', error: err.message });
  }
});

module.exports = router;