// api/products/productController.js
const Response = require('../../utils/Response');
const Validator = require('../../utils/Validator');
const {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} = require('./productService');

const productController = {
  // Listar todos
  getAll: async (req, res) => {
    try {
      const products = await getAllProducts();
      return Response.success(res, products, 200, 'Produtos listados');
    } catch (error) {
      return Response.serverError(res, error);
    }
  },

  // Obter por ID
  getById: async (req, res) => {
    try {
      const product = await getProductById(req.params.id);
      if (!product) {
        return Response.notFound(res);
      }
      return Response.success(res, product);
    } catch (error) {
      return Response.serverError(res, error);
    }
  },

  // Criar
  create: async (req, res) => {
    try {
      const { name, description, price, category_id } = req.body;

      // Validar
      const errors = Validator.validate(
        { name, price },
        {
          name: { required: true, minLength: 3 },
          price: { required: true },
        }
      );

      if (errors) {
        return Response.error(res, errors, 400, 'Validação falhou');
      }

      const product = await createProduct(name, description, price, category_id);
      return Response.created(res, product, 'Produto criado');
    } catch (error) {
      return Response.serverError(res, error);
    }
  },

  // Atualizar
  update: async (req, res) => {
    try {
      const product = await updateProduct(req.params.id, req.body);
      if (!product) {
        return Response.notFound(res);
      }
      return Response.success(res, product, 200, 'Produto atualizado');
    } catch (error) {
      return Response.serverError(res, error);
    }
  },

  // Deletar
  delete: async (req, res) => {
    try {
      const success = await deleteProduct(req.params.id);
      if (!success) {
        return Response.notFound(res);
      }
      return Response.success(res, { id: req.params.id }, 200, 'Produto deletado');
    } catch (error) {
      return Response.serverError(res, error);
    }
  },
};

module.exports = productController;
