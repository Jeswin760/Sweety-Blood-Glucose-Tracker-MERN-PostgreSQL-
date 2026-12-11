require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { notFound, errorHandler } = require('./middleware/error.middleware');

const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json({ limit: '20kb' }));
app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, limit: 100 }));
app.get('/api/health', (req, res) => res.json({ success: true, message: 'Sweety API is running' }));
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/readings', require('./routes/reading.routes'));
app.use('/api/reports', require('./routes/report.routes'));
app.use(notFound);
app.use(errorHandler);
module.exports = app;
