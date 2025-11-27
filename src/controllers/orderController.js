/**
 * orderController.js
 * 
 * Controlador para manejar operaciones CRUD de pedidos.
 */

const Order = require('../models/Order');
const Menu = require('../models/Menu');

/**
 * Crear un nuevo pedido
 * POST /api/orders
 * Body: { mesa, platos: [{nombre, categoria, cantidad}], notas }
 */
async function createOrder(req, res) {
  try {
    const { mesa, platos, notas } = req.body;
    const user = req.session.user; // Usuario de la sesión
    
    // Validaciones
    if (!mesa || !platos || !Array.isArray(platos) || platos.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Mesa y platos son requeridos'
      });
    }
    
    // Verificar que el usuario sea mozo
    if (user.role !== 'mozo') {
      return res.status(403).json({
        success: false,
        message: 'Solo los mozos pueden crear pedidos'
      });
    }
    
    // Crear el pedido
    const orderData = {
      mesa,
      platos,
      notas: notas || '',
      mozoId: user.id,
      mozoNombre: user.name
    };
    
    const newOrder = await Order.create(orderData);
    
    // Emitir evento de Socket.IO (lo haremos después)
    if (req.app.get('io')) {
      req.app.get('io').emit('nuevo-pedido', newOrder);
    }
    
    return res.status(201).json({
      success: true,
      message: 'Pedido creado exitosamente',
      order: newOrder
    });
    
  } catch (error) {
    console.error('Error creando pedido:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al crear pedido'
    });
  }
}

/**
 * Obtener todos los pedidos
 * GET /api/orders
 */
async function getAllOrders(req, res) {
  try {
    const orders = await Order.findAll();
    
    return res.status(200).json({
      success: true,
      orders: orders
    });
    
  } catch (error) {
    console.error('Error obteniendo pedidos:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al obtener pedidos'
    });
  }
}

/**
 * Obtener pedidos del mozo actual
 * GET /api/orders/my-orders
 */
async function getMyOrders(req, res) {
  try {
    const user = req.session.user;
    
    if (user.role !== 'mozo') {
      return res.status(403).json({
        success: false,
        message: 'Solo los mozos pueden ver sus pedidos'
      });
    }
    
    const orders = await Order.findByMozo(user.id);
    
    return res.status(200).json({
      success: true,
      orders: orders
    });
    
  } catch (error) {
    console.error('Error obteniendo mis pedidos:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al obtener pedidos'
    });
  }
}

/**
 * Obtener pedidos activos
 * GET /api/orders/active
 */
async function getActiveOrders(req, res) {
  try {
    const orders = await Order.findActive();
    
    return res.status(200).json({
      success: true,
      orders: orders
    });
    
  } catch (error) {
    console.error('Error obteniendo pedidos activos:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al obtener pedidos activos'
    });
  }
}

/**
 * Obtener un pedido por ID
 * GET /api/orders/:id
 */
async function getOrderById(req, res) {
  try {
    const { id } = req.params;
    
    const order = await Order.findById(id);
    
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Pedido no encontrado'
      });
    }
    
    return res.status(200).json({
      success: true,
      order: order
    });
    
  } catch (error) {
    console.error('Error obteniendo pedido:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al obtener pedido'
    });
  }
}

/**
 * Actualizar estado de un pedido
 * PATCH /api/orders/:id/status
 * Body: { estado }
 */
async function updateOrderStatus(req, res) {
  try {
    const { id } = req.params;
    const { estado } = req.body;
    const user = req.session.user;
    
    // Validar estado
    const estadosValidos = ['Pendiente', 'En Preparación', 'Listo para Servir'];
    if (!estadosValidos.includes(estado)) {
      return res.status(400).json({
        success: false,
        message: 'Estado inválido'
      });
    }
    
    // Solo cocineros pueden cambiar el estado
    if (user.role !== 'cocinero') {
      return res.status(403).json({
        success: false,
        message: 'Solo los cocineros pueden cambiar el estado'
      });
    }
    
    // Actualizar el pedido
    const updatedOrder = await Order.updateEstado(
      id, 
      estado, 
      user.id, 
      user.name
    );
    
    // Emitir evento de Socket.IO
    if (req.app.get('io')) {
      req.app.get('io').emit('estado-actualizado', updatedOrder);
    }
    
    return res.status(200).json({
      success: true,
      message: 'Estado actualizado exitosamente',
      order: updatedOrder
    });
    
  } catch (error) {
    console.error('Error actualizando estado:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Error al actualizar estado'
    });
  }
}

/**
 * Actualizar notas de un pedido
 * PATCH /api/orders/:id/notes
 * Body: { notas }
 */
async function updateOrderNotes(req, res) {
  try {
    const { id } = req.params;
    const { notas } = req.body;
    
    const updatedOrder = await Order.updateNotas(id, notas);
    
    return res.status(200).json({
      success: true,
      message: 'Notas actualizadas',
      order: updatedOrder
    });
    
  } catch (error) {
    console.error('Error actualizando notas:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al actualizar notas'
    });
  }
}

/**
 * Eliminar un pedido
 * DELETE /api/orders/:id
 */
async function deleteOrder(req, res) {
  try {
    const { id } = req.params;
    
    await Order.delete(id);
    
    // Emitir evento de Socket.IO
    if (req.app.get('io')) {
      req.app.get('io').emit('pedido-eliminado', { orderId: id });
    }
    
    return res.status(200).json({
      success: true,
      message: 'Pedido eliminado'
    });
    
  } catch (error) {
    console.error('Error eliminando pedido:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Error al eliminar pedido'
    });
  }
}

module.exports = {
  createOrder,
  getAllOrders,
  getMyOrders,
  getActiveOrders,
  getOrderById,
  updateOrderStatus,
  updateOrderNotes,
  deleteOrder
};