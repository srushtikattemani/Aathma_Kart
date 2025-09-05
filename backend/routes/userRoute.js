const express = require('express');
const router = express.Router();
const Order = require('../models/Order');

// Middleware to ensure the user is logged in (Google OAuth middleware)
function ensureAuthenticated(req, res, next) {
  if (req.isAuthenticated()) return next();
  res.status(401).json({ message: "Unauthorized" });
}

// 📦 Fetch orders for logged-in user
router.get('/my-orders', ensureAuthenticated, async (req, res) => {
  try {
    const orders = await Order.find({ userEmail: req.user.email }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    console.error("Error fetching user orders:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;