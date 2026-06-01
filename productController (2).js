// config/constants.js
const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  INTERNAL_SERVER_ERROR: 500,
};

const ROLES = {
  ADMIN: 'admin',
  USER: 'user',
  STAFF: 'staff',
};

const MESSAGES = {
  SUCCESS: 'Operação realizada com sucesso',
  ERROR: 'Erro ao processar a requisição',
  NOT_FOUND: 'Recurso não encontrado',
  UNAUTHORIZED: 'Não autorizado',
  INVALID_CREDENTIALS: 'Credenciais inválidas',
};

module.exports = {
  HTTP_STATUS,
  ROLES,
  MESSAGES,
};
