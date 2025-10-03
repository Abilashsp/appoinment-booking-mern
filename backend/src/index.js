require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');

const authRoutes = require('./routes/auth');
const appointmentRoutes = require('./routes/appointments');

const app = express();

app.use(helmet());
app.use(express.json());
const allowedOrigin = process.env.CORS_ORIGIN || true;
app.use(cors({ origin: allowedOrigin }));
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// General rate limiter
const limiter = rateLimit({ windowMs: 60_000, max: process.env.RATE_LIMIT_MAX ? parseInt(process.env.RATE_LIMIT_MAX, 10) : 200 });
app.use(limiter);

// Extra strict limiter for auth endpoints to prevent brute force
const authLimiter = rateLimit({ windowMs: 60_000, max: process.env.AUTH_RATE_LIMIT_MAX ? parseInt(process.env.AUTH_RATE_LIMIT_MAX, 10) : 10 });
app.use('/api/auth', authLimiter);

app.use('/api/auth', authRoutes);
app.use('/api/appointments', appointmentRoutes);

console.log('Mounted routes: /api/auth and /api/appointments');

// Simple debug endpoint (dev only) to see counts
app.get('/api/debug/users', async (req, res) => {
  try {
    const User = require('./models/User');
    const businessCount = await User.countDocuments({ role: 'business' });
    const customerCount = await User.countDocuments({ role: 'customer' });
    res.json({ businessCount, customerCount });
  } catch (err) {
    res.status(500).json({ message: 'error' });
  }
});

const PORT = process.env.PORT || 4000;
const MONGO = process.env.MONGO_URI || 'mongodb://localhost:27017/appointments';

mongoose.set('strictQuery', false);
mongoose
  .connect(MONGO)
  .then(() => {
    console.log('Connected to MongoDB');
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error('Mongo connection error', err);
    process.exit(1);
  });
