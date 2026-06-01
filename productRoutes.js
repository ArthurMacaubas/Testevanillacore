// api/auth/authService.js
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../../config/database');

const authService = {
  // Registrar usuário
  register: async (name, email, password) => {
    const connection = await pool.getConnection();
    try {
      // Verificar se email já existe
      const [existing] = await connection.query(
        'SELECT id FROM users WHERE email = ?',
        [email]
      );

      if (existing.length > 0) {
        throw new Error('Email já existe');
      }

      // Hash da senha
      const hashedPassword = await bcrypt.hash(password, 10);

      // Inserir usuário
      const [result] = await connection.query(
        'INSERT INTO users (name, email, password, role, created_at) VALUES (?, ?, ?, ?, NOW())',
        [name, email, hashedPassword, 'user']
      );

      return {
        id: result.insertId,
        name,
        email,
        role: 'user',
      };
    } finally {
      connection.release();
    }
  },

  // Login
  login: async (email, password) => {
    const connection = await pool.getConnection();
    try {
      // Buscar usuário
      const [users] = await connection.query(
        'SELECT * FROM users WHERE email = ?',
        [email]
      );

      if (users.length === 0) {
        throw new Error('Email ou senha incorretos');
      }

      const user = users[0];

      // Verificar senha
      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        throw new Error('Email ou senha incorretos');
      }

      // Gerar token JWT
      const token = jwt.sign(
        { id: user.id, email: user.email, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRE || '7d' }
      );

      return {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
        token,
      };
    } finally {
      connection.release();
    }
  },

  // Obter usuário por ID
  getUserById: async (userId) => {
    const connection = await pool.getConnection();
    try {
      const [users] = await connection.query(
        'SELECT id, name, email, role, created_at FROM users WHERE id = ?',
        [userId]
      );

      return users.length > 0 ? users[0] : null;
    } finally {
      connection.release();
    }
  },
};

module.exports = authService;
