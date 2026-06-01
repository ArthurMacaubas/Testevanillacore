// api/index.js - Centraliza todas as rotas da API
const express = require('express');
const authRoutes = require('./auth/authRoutes');
const productRoutes = require('./products/productRoutes');
// Importar outros recursos conforme necessário
// const userRoutes = require('./users/userRoutes');
// const orderRoutes = require('./orders/orderRoutes');
// const categoryRoutes = require('./categories/categoryRoutes');

const router = express.Router();

// Registrar rotas
router.use('/auth', authRoutes);
router.use('/products', productRoutes);
// router.use('/usuarios', userRoutes);
// router.use('/pedidos', orderRoutes);
// router.use('/categorias', categoryRoutes);

// Alias em português
router.use('/produtos', productRoutes);

module.exports = router;
