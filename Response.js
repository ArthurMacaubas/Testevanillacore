// Middleware de tratamento de erros
const Response = require('../utils/Response');

const errorHandler = (err, req, res, next) => {
  console.error('Erro capturado:', err);

  // Erro de validação
  if (err.validationError) {
    return Response.error(res, err.message, 400, 'Erro de validação');
  }

  // Erro de autenticação
  if (err.name === 'UnauthorizedError') {
    return Response.unauthorized(res, 'Token inválido ou expirado');
  }

  // Erro de banco de dados
  if (err.code && err.code.startsWith('ER_')) {
    console.error('Erro no banco:', err);
    return Response.serverError(res, 'Erro na base de dados');
  }

  // Erro genérico
  return Response.serverError(res, err);
};

module.exports = errorHandler;
