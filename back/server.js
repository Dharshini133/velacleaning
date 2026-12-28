require('dotenv').config({ path: require('path').join(__dirname, '.env') });
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const connectDB = require('./config/db');
const { UPLOAD_ROOT } = require('./middleware/uploadBookingImages');
const { notFound, errorHandler } = require('./middleware/error');

const app = express();

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true }));
app.use(express.json({ limit: '1mb' }));

// uploaded booking photos (random file names). CORP header lets the React app on another port display them.
app.use('/uploads', express.static(UPLOAD_ROOT, {
  index: false,
  setHeaders: (res) => { res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin'); res.setHeader('X-Content-Type-Options', 'nosniff'); },
}));

app.get('/api/health', (req, res) => res.json({ status: 'ok', app: 'Vela Cleaning API' }));
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/services', require('./routes/serviceRoutes'));
app.use('/api/profile', require('./routes/profileRoutes'));
app.use('/api/coupons', require('./routes/couponRoutes'));
app.use('/api/quote', require('./routes/quoteRoutes'));
app.use('/api/bookings', require('./routes/bookingRoutes'));
app.use('/api/admin/bookings', require('./routes/adminBookingRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
connectDB().then(() => app.listen(PORT, () => console.log(`Vela Cleaning API running on http://localhost:${PORT}`)));