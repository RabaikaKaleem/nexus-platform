const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');
const mongoSanitize = require('express-mongo-sanitize');
const xss = require('xss-clean');

const { errorHandler, notFound } = require('./middleware/errorHandler');
const swaggerSetup = require('./config/swagger');

const authRoutes = require('./routes/auth.routes');
const profileRoutes = require('./routes/profile.routes');
const meetingRoutes = require('./routes/meeting.routes');
const documentRoutes = require('./routes/document.routes');
const paymentRoutes = require('./routes/payment.routes');
const userRoutes = require('./routes/user.routes');

const app = express();

// ── trust proxy when deployed behind Render/Heroku ──
app.set('trust proxy', 1);

// ── Security & parsing ──
app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_URL?.split(',') ?? '*',
    credentials: true,
  })
);
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(mongoSanitize());
app.use(xss());
if (process.env.NODE_ENV !== 'test') app.use(morgan('dev'));

// ── Global rate limiter ──
app.use(
  rateLimit({
    windowMs: (Number(process.env.RATE_LIMIT_WINDOW_MIN) || 15) * 60 * 1000,
    max: Number(process.env.RATE_LIMIT_MAX) || 100,
    standardHeaders: true,
    legacyHeaders: false,
  })
);

// ── Health ──
app.get('/health', (_req, res) =>
  res.json({ status: 'ok', service: 'nexus-backend', time: new Date().toISOString() })
);

// ── Static file serving for locally-stored uploads ──
// In production, switch STORAGE_DRIVER=s3 and remove this.
if ((process.env.STORAGE_DRIVER || 'local') === 'local') {
  app.use(
    '/uploads',
    express.static(path.resolve(process.env.UPLOAD_DIR || './uploads'))
  );
}

// ── Routes ──
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/profiles', profileRoutes);
app.use('/api/meetings', meetingRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/payments', paymentRoutes);

// ── Swagger docs ──
swaggerSetup(app);

// ── 404 + error ──
app.use(notFound);
app.use(errorHandler);

module.exports = app;
