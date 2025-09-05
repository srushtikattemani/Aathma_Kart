const express = require('express');
const passport = require('passport');
const router = express.Router();
const Order = require('../models/Order')
const UserInfo = require('../models/Information'); // User info model

function ensureAuthenticated(req, res, next) {
  if (req.isAuthenticated()) return next();
  res.status(401).json({ message: "Unauthorized" });
}

// Google OAuth Login
router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }));

// Google OAuth Callback
router.get('/google/callback',
  passport.authenticate('google', { failureRedirect: '/' }),
  (req, res) => {
    res.redirect('/auth/success');// Redirect to homepage after login
  }
);

router.get('/success', (req, res) => {
  // This is still served from onrender.com
  // So the session cookie is accessible here
  res.send(`
    <script>
      window.location.href = "https://aathmakart.in?loggedIn=true";
    </script>
  `);
});

// Logout
router.get('/logout', (req, res, next) => {
  req.logout(err => {
    if (err) return next(err);

    req.session.destroy(err => {
      if (err) return next(err);

      res.clearCookie('connect.sid', {
        path: '/',
        secure: true,
        sameSite: 'None'
      });

      res.redirect('/');
    });
  });
});


// Current logged in user
router.get('/me', (req, res) => {
  if (!req.user) return res.json(null);

  res.json({
    name: req.user.name,
    email: req.user.email,
    image: req.user.image
  });
});


// Route to return full user info for autofill
router.get('/user-info', async (req, res) => {
  try {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: 'Not logged in' });
    }

    // Get user email from session (Google login)
    const email = req.user.email;
    if (!email) return res.status(400).json({ message: 'Email missing from session' });

    const info = await UserInfo.findOne({ userEmail: email });
    console.log('Found user info =', info);

    if (!info) {
      return res.status(404).json({ message: 'No address info saved yet' });
    }

    res.json(info);
  } catch (err) {
    console.error('Error getting user info:', err);
    res.status(500).json({ message: 'Error fetching user data' });
  }
});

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
