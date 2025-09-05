require('dotenv').config();
const express = require('express');
const path = require('path');
const app = express();
const PORT = 3500;
const session = require('express-session');
const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const mongoose = require('mongoose');
const cors = require('cors');
const productRoute = require('./routes/upload');
const checkoutRoute = require('./routes/checkout');
const Product = require('./models/Product')
const productPageRoute = require('./routes/productRoute');
const authRoute = require('./routes/authRoute');
const User = require('./models/User');
const userRoutes = require('./routes/userRoute');
const MongoStore = require('connect-mongo');

const allowedOrigins = ['https://aathmakart.in', 'http://localhost:3500'];

app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('CORS not allowed from: ' + origin));
    }
  },
  credentials: true
}));

app.set('trust proxy', 1);

// Session setup
app.use(session({
  secret: 'aathma_secret_api_key_W3bDe$ign',
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({
    mongoUrl: process.env.MONGO_URI,
    collectionName: 'sessions'
  }),
  cookie: {
    secure: true,
    sameSite: 'None',
    maxAge: 1000 * 60 * 60 * 24 * 7 // 7 days
  }
}));

app.use(passport.initialize());
app.use(passport.session());

// Passport serialize/deserialize
passport.serializeUser((user, done) => done(null, user.id));
passport.deserializeUser(async (id, done) => {
  const user = await User.findById(id);
  done(null, user);
});

// Google OAuth Strategy
passport.use(new GoogleStrategy({
  clientID: process.env.GOOGLE_ID,
  clientSecret: process.env.GOOGLE_SECRET,
  callbackURL: 'https://aathmakart.onrender.com/auth/google/callback'
}, async (accessToken, refreshToken, profile, done) => {
  let existingUser = await User.findOne({ googleId: profile.id });
  if (!existingUser) {
    existingUser = await User.create({
      googleId: profile.id,
      name: profile.displayName,
      email: profile.emails[0].value,
      image: profile.photos[0].value
    });
  }
  done(null, existingUser);
}));

app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend/public')));
app.use(express.static(path.join(__dirname, '../frontend/assets')));
app.use(express.static(path.join(__dirname, '../frontend/views')));
app.use(express.static(path.join(__dirname, '../frontend/admin/public')));
app.use('/uploads', express.static(path.join(__dirname, './uploads')));
app.use('/api', productRoute);
app.use('/', checkoutRoute);
app.use('/api/products', productPageRoute);
app.use('/auth', authRoute);
app.use('/user-auth', userRoutes);

app.listen(PORT, (err)=>{
    if(!err)
        console.log('App is running on PORT: ',PORT);
    else
        console.error('Error:', err)
});

mongoose.connect(process.env.MONGO_URI)
.then(()=>
    console.log('MongoDB Connected')
)
.catch(
    err => console.error('Connection Error: ', err)
);

app.get('/', (req,res)=>{
    res.sendFile(path.join(__dirname, '../frontend/index.html'))
});

app.get('/cart', (req,res)=>{
    res.sendFile(path.join(__dirname, '../frontend/views/cart.html'))
});

app.get('/admin', (req,res)=>{
    res.sendFile(path.join(__dirname, '../frontend/admin/AdminPanel.html'));
});

app.get('/search', async (req, res) => {
    const query = req.query.q?.trim();
  
    if (!query) {
      return res.json([]); // return empty array if no query
    }
  
    try {
      const products = await Product.find({
        name: { $regex: query, $options: 'i' } // case-insensitive partial match
      }).limit(10); // limit results for performance
  
      res.json(products);
    } catch (err) {
      res.status(500).json({ error: 'Server error' });
    }
  });

  app.get('/product/:slug', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/views/product.html'));
  });
  app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/views/login.html'));
  });

  app.get('/search-results', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/views/search.html'));
  });
  
  app.get('/terms', (req,res)=>{
    res.sendFile(path.join(__dirname, '../frontend/views/terms.html'))
  });
  app.get('/shipping', (req,res)=>{
    res.sendFile(path.join(__dirname, '../frontend/views/shipping.html'))
  });
  app.get('/refund', (req,res)=>{
    res.sendFile(path.join(__dirname, '../frontend/views/refund.html'))
  });
  app.get('/about', (req,res)=>{
    res.sendFile(path.join(__dirname, '../frontend/views/about.html'))
  })