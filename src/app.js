const express = require('express');
const cors = require('cors');
const path = require('path');
const taskRoutes = require('./routes/task.routes');
const errorHandler = require('./middlewares/error.handler');

const app = express();

// Desactivar cabecera X-Powered-By para no exponer la tecnología del servidor
app.disable('x-powered-by');

// Cabeceras HTTP de seguridad (sin dependencias externas)
app.use((req, res, next) => {
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'"
  );
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  next();
});

// Rate limiting básico en memoria para la API (sin dependencias externas)
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX = 100;
const requestCounts = new Map();

const apiRateLimiter = (req, res, next) => {
  if (process.env.NODE_ENV === 'test') {
    return next();
  }

  const now = Date.now();
  const key = req.ip || 'unknown';
  const entry = requestCounts.get(key);

  if (!entry || now > entry.resetAt) {
    requestCounts.set(key, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return next();
  }

  if (entry.count >= RATE_LIMIT_MAX) {
    return res.status(429).json({ error: 'Too many requests, please try again later.' });
  }

  entry.count += 1;
  return next();
};

// Middlewares
const allowedOrigin = process.env.ALLOWED_ORIGIN || 'http://localhost:3000';
app.use(
  cors({
    origin: allowedOrigin,
    methods: ['GET', 'POST', 'PUT', 'DELETE']
  })
);
app.use(express.json({ limit: '16kb' }));
app.use(express.static(path.join(__dirname, 'public')));

// Rutas de la API
app.use('/api/v1/tasks', apiRateLimiter, taskRoutes);

// Manejo centralizado de errores
app.use(errorHandler);

module.exports = app;
