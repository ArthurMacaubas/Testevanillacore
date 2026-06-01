const express = require('express');
const cors = require('cors');
require('dotenv').config();

// Imports
const apiRoutes = require('./api');
const errorHandler = require('./middlewares/errorHandler');
const Response = require('./utils/Response');

const app = express();

// ===== MIDDLEWARES GLOBAIS =====

// CORS
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
}));

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Logger simples
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// ===== ROTAS =====

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({ 
    status: 'OK', 
    message: 'Servidor rodando',
    timestamp: new Date().toISOString()
  });
});

// Welcome
app.get('/', (req, res) => {
  res.status(200).json({ 
    project: 'VanillaCore API',
    version: '1.0.0',
    status: 'online',
    endpoints: {
      auth: '/api/auth',
      products: '/api/products',
      health: '/health'
    }
  });
});

// API Routes
app.use('/api', apiRoutes);

// ===== TRATAMENTO DE ERROS =====

// 404 - Not Found
app.use((req, res) => {
  Response.notFound(res, `Rota não encontrada: ${req.method} ${req.path}`);
});

// Middleware de erro global
app.use(errorHandler);

// ===== SERVER =====

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`\n🍦 VanillaCore API rodando em http://localhost:${PORT}`);
  console.log(`📡 CORS habilitado para: ${process.env.CORS_ORIGIN}`);
  console.log(`🔗 Saúde da API: http://localhost:${PORT}/health\n`);
});

module.exports = app;
