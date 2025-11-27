/**
 * Rutas relacionadas con pedidos del restaurante.
 */

const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { isAuthenticated, isMozo, isCocinero } = require('../middleware/authMiddleware');

/**
 * POST /api/orders
 * Crear un nuevo pedido
 * Requiere: Autenticación + Rol de Mozo
 * Body: { mesa, platos, notas }
 */
router.post('/', isAuthenticated, isMozo, orderController.createOrder);

/**
 * GET /api/orders
 * Obtener todos los pedidos
 * Requiere: Autenticación
 */
router.get('/', isAuthenticated, orderController.getAllOrders);

/**
 * GET /api/orders/my-orders
 * Obtener pedidos del mozo actual
 * Requiere: Autenticación + Rol de Mozo
 */
router.get('/my-orders', isAuthenticated, isMozo, orderController.getMyOrders);

/**
 * GET /api/orders/active
 * Obtener pedidos activos (Pendiente, En Preparación, Listo para Servir)
 * Requiere: Autenticación
 */
router.get('/active', isAuthenticated, orderController.getActiveOrders);

/**
 * GET /api/orders/:id
 * Obtener un pedido específico por ID
 * Requiere: Autenticación
 */
router.get('/:id', isAuthenticated, orderController.getOrderById);

/**
 * PATCH /api/orders/:id/status
 * Actualizar estado de un pedido
 * Requiere: Autenticación + Rol de Cocinero
 * Body: { estado }
 */
router.patch('/:id/status', isAuthenticated, isCocinero, orderController.updateOrderStatus);

/**
 * PATCH /api/orders/:id/notes
 * Actualizar notas de un pedido
 * Requiere: Autenticación
 * Body: { notas }
 */
router.patch('/:id/notes', isAuthenticated, orderController.updateOrderNotes);

/**
 * DELETE /api/orders/:id
 * Eliminar un pedido
 * Requiere: Autenticación
 */
router.delete('/:id', isAuthenticated, orderController.deleteOrder);

module.exports = router;