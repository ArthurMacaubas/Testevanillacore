// api/products/productRoutes.js
const express = require('express');
const productController = require('./productController');
const auth = require('../../middlewares/auth');

const router = express.Router();

// Públicas
router.get('/', productController.getAll);
router.get('/:id', productController.getById);

// Protegidas (admin)
router.post('/', auth.authenticate, productController.create);
router.put('/:id', auth.authenticate, productController.update);
router.delete('/:id', auth.authenticate, productController.delete);

module.exports = router;
