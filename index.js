// api/auth/authController.js
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Response = require('../../utils/Response');
const Validator = require('../../utils/Validator');
const { register, login, getUserById } = require('./authService');

const authController = {
  // Registrar novo usuário
  register: async (req, res) => {
    try {
      const { name, email, password } = req.body;

      // Validar entrada
      const errors = Validator.validate({ name, email, password }, {
        name: { required: true, minLength: 3 },
        email: { required: true, email: true },
        password: { required: true, minLength: 8 },
      });

      if (errors) {
        return Response.error(res, errors, 400, 'Validação falhou');
      }

      // Registrar
      const user = await register(name, email, password);
      return Response.created(res, user, 'Usuário criado com sucesso');
    } catch (error) {
      if (error.message.includes('já existe')) {
        return Response.error(res, error.message, 409, 'Email já registrado');
      }
      return Response.serverError(res, error);
    }
  },

  // Login
  login: async (req, res) => {
    try {
      const { email, password } = req.body;

      // Validar entrada
      const errors = Validator.validate({ email, password }, {
        email: { required: true, email: true },
        password: { required: true },
      });

      if (errors) {
        return Response.error(res, errors, 400, 'Validação falhou');
      }

      // Fazer login
      const { user, token } = await login(email, password);
      return Response.success(res, { user, token }, 200, 'Login realizado com sucesso');
    } catch (error) {
      return Response.error(res, error.message, 401, 'Credenciais inválidas');
    }
  },

  // Obter perfil do usuário logado
  getProfile: async (req, res) => {
    try {
      const user = await getUserById(req.user.id);
      if (!user) {
        return Response.notFound(res, 'Usuário não encontrado');
      }
      return Response.success(res, user);
    } catch (error) {
      return Response.serverError(res, error);
    }
  },
};

module.exports = authController;
