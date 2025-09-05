const express = require('express');
const router = express.Router();
const multer = require('multer');
const Product = require('../models/Product');
const Order = require('../models/Order');
const User = require('../models/Information');

// Configure Multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage });

// POST /api/products - Add new product
router.post('/admin/products', upload.array('images', 5), async (req, res) => {
  try {
    const images = req.files.map(file => `/uploads/${file.filename}`);
    const { name, description, information, stock, price, category, featured } = req.body;

    const newProduct = new Product({
      name,
      description,
      information,
      stock,
      price,
      category,
      images,
      featured: featured === 'true'
    });

    await newProduct.save();
    res.status(201).json({ message: 'Product saved successfully!' });
  } catch (error) {
    res.status(500).json({ error: 'Something went wrong.' });
  }
});

// GET /api/products - Fetch all products
router.get('/products', async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: 'Could not fetch products.' });
  }
});

// PUT /api/products/:id - Update product
router.put('/admin/products/:id', upload.array('newImages'), async (req, res) => {
  try {
    const {
      name,
      description,
      information,
      stock,
      price,
      category,
      existingImages,
      featured
    } = req.body;

    const newImages = req.files.map(file => `/uploads/${file.filename}`);
    const retainedImages = JSON.parse(existingImages || '[]');

    const updatedProduct = await Product.findByIdAndUpdate(
      req.params.id,
      {
        name,
        description,
        information,
        stock,
        price,
        category,
        images: [...retainedImages, ...newImages],
        featured: featured === 'true'
      },
      { new: true }
    );

    if (!updatedProduct) {
      return res.status(404).json({ error: 'Product not found.' });
    }

    res.json({ message: 'Product updated successfully.', product: updatedProduct });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update product.' });
  }
});

// DELETE /api/products/:id - Delete a product
router.delete('/admin/products/:id', async (req, res) => {
  try {
    const deleted = await Product.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Product not found.' });

    res.json({ message: 'Product deleted successfully.' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete product.' });
  }
});

// GET /api/admin/orders - Fetch all orders with user info
router.get('/admin/orders', async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 }).lean();

    const populatedOrders = await Promise.all(
      orders.map(async (order) => {
        const user = await User.findById(order.userId).lean();
        return { ...order, user: user || {} };
      })
    );

    res.json(populatedOrders);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch orders.' });
  }
});

// PUT /api/admin/orders/:id - Update order status
router.put('/admin/orders/:id', async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!order) return res.status(404).json({ error: 'Order not found.' });

    res.json({ message: 'Order status updated.', order });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update order status.' });
  }
});

// DELETE /api/admin/orders/:id - Delete order
router.delete('/admin/orders/:id', async (req, res) => {
  try {
    const order = await Order.findByIdAndDelete(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    res.json({ message: 'Order deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete order', error: err.message });
  }
});

// GET /api/products/category/:category - Get products by category
router.get('/products/category/:category', async (req, res) => {
  try {
    const { category } = req.params;
    const products = await Product.find({ category });
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: 'Server Error' });
  }
});

module.exports = router;
