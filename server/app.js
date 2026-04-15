const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const cookieParser = require('cookie-parser');
const compression = require('compression');

const authRoutes           = require('./routes/auth');
const movieRoutes          = require('./routes/movies');
const historyRoutes        = require('./routes/history');
const ratingRoutes         = require('./routes/ratings');
const recommendationRoutes = require('./routes/recommendations');
const adminRoutes          = require('./routes/admin');
const watchlistRoutes      = require('./routes/watchlist');
const notificationRoutes   = require('./routes/notifications');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// ── Security & Parsing ──────────────────────────────────────────────────────
app.use(helmet());
app.use(compression()); // gzip all responses
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(cookieParser());
app.use(express.json());
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// ── Rate Limiting ────────────────────────────────────────────────────────────
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: process.env.NODE_ENV === 'production' ? 500 : 0,
  skip: () => process.env.NODE_ENV !== 'production',
  standardHeaders: true,
  legacyHeaders: false,
});
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { error: 'Too many attempts, please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api', limiter);
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);

// ── Routes ───────────────────────────────────────────────────────────────────
app.use('/api/auth',            authRoutes);
app.use('/api/movies',          movieRoutes);
app.use('/api/history',         historyRoutes);
app.use('/api/ratings',         ratingRoutes);
app.use('/api/recommendations', recommendationRoutes);
app.use('/api/admin',           adminRoutes);
app.use('/api/watchlist',       watchlistRoutes);
app.use('/api/notifications',   notificationRoutes);

// ── Health Check ─────────────────────────────────────────────────────────────
app.get('/', (req, res) => res.json({ message: 'CineAI API is running' }));
app.get('/health', (req, res) => res.json({ status: 'ok', timestamp: new Date() }));

// ── Error Handler (must be last) ─────────────────────────────────────────────
app.use(errorHandler);

module.exports = app;
