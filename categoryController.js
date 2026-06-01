// api/products/productService.js
const pool = require('../../config/database');

const productService = {
  getAllProducts: async () => {
    const connection = await pool.getConnection();
    try {
      const [products] = await connection.query(
        'SELECT * FROM products WHERE active = 1 ORDER BY name ASC'
      );
      return products;
    } finally {
      connection.release();
    }
  },

  getProductById: async (id) => {
    const connection = await pool.getConnection();
    try {
      const [products] = await connection.query(
        'SELECT * FROM products WHERE id = ? AND active = 1',
        [id]
      );
      return products.length > 0 ? products[0] : null;
    } finally {
      connection.release();
    }
  },

  createProduct: async (name, description, price, categoryId) => {
    const connection = await pool.getConnection();
    try {
      const [result] = await connection.query(
        'INSERT INTO products (name, description, price, category_id, active, created_at) VALUES (?, ?, ?, ?, 1, NOW())',
        [name, description, price, categoryId]
      );

      return {
        id: result.insertId,
        name,
        description,
        price,
        category_id: categoryId,
      };
    } finally {
      connection.release();
    }
  },

  updateProduct: async (id, data) => {
    const connection = await pool.getConnection();
    try {
      await connection.query(
        'UPDATE products SET name = ?, description = ?, price = ?, category_id = ? WHERE id = ?',
        [data.name, data.description, data.price, data.category_id, id]
      );

      return productService.getProductById(id);
    } finally {
      connection.release();
    }
  },

  deleteProduct: async (id) => {
    const connection = await pool.getConnection();
    try {
      const result = await connection.query(
        'UPDATE products SET active = 0 WHERE id = ?',
        [id]
      );
      return result.affectedRows > 0;
    } finally {
      connection.release();
    }
  },
};

module.exports = productService;
