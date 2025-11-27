/**
 * Modelo para manejar operaciones relacionadas con pedidos.
 * Incluye CRUD completo, filtros y actualización de estados.
 */

const { readJSONFile, writeJSONFile } = require('../utils/fileManager');
const config = require('../config/config');

class Order {
  /**
   * Crear un nuevo pedido
   * @param {Object} orderData - Datos del pedido
   * @returns {Promise<Object>} - Pedido creado
   */
  static async create(orderData) {
    try {
      const orders = await readJSONFile(config.files.orders);
      
      // Crear nuevo pedido con ID único basado en timestamp
      const newOrder = {
        id: `order_${Date.now()}`,
        mesa: orderData.mesa,
        platos: orderData.platos, // Array de {nombre, categoria, cantidad}
        estado: 'Pendiente', // Estado inicial
        mozoId: orderData.mozoId,
        mozoNombre: orderData.mozoNombre,
        cocineroId: null, // Se asigna cuando el cocinero acepta
        cocineroNombre: null,
        notas: orderData.notas || '', // Notas opcionales del mozo
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      // Agregar a la lista y guardar
      orders.push(newOrder);
      await writeJSONFile(config.files.orders, orders);

      return newOrder;
      
    } catch (error) {
      throw new Error(`Error creando pedido: ${error.message}`);
    }
  }

  /**
   * Obtener todos los pedidos
   * @returns {Promise<Array>} - Lista de pedidos
   */
  static async findAll() {
    try {
      const orders = await readJSONFile(config.files.orders);
      // Ordenar por fecha de creación (más recientes primero)
      return orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } catch (error) {
      throw new Error(`Error obteniendo pedidos: ${error.message}`);
    }
  }

  /**
   * Obtener pedido por ID
   * @param {string} orderId - ID del pedido
   * @returns {Promise<Object|null>} - Pedido encontrado o null
   */
  static async findById(orderId) {
    try {
      const orders = await readJSONFile(config.files.orders);
      const order = orders.find(o => o.id === orderId);
      return order || null;
    } catch (error) {
      throw new Error(`Error buscando pedido: ${error.message}`);
    }
  }

  /**
   * Obtener pedidos por mozo
   * @param {string} mozoId - ID del mozo
   * @returns {Promise<Array>} - Lista de pedidos del mozo
   */
  static async findByMozo(mozoId) {
    try {
      const orders = await readJSONFile(config.files.orders);
      const mozoOrders = orders.filter(o => o.mozoId === mozoId);
      return mozoOrders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } catch (error) {
      throw new Error(`Error obteniendo pedidos del mozo: ${error.message}`);
    }
  }

  /**
   * Obtener pedidos por estado
   * @param {string} estado - Estado del pedido
   * @returns {Promise<Array>} - Lista de pedidos con ese estado
   */
  static async findByEstado(estado) {
    try {
      const orders = await readJSONFile(config.files.orders);
      const filteredOrders = orders.filter(o => o.estado === estado);
      return filteredOrders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } catch (error) {
      throw new Error(`Error obteniendo pedidos por estado: ${error.message}`);
    }
  }

  /**
   * Obtener pedidos activos (no entregados/cancelados)
   * @returns {Promise<Array>} - Lista de pedidos activos
   */
  static async findActive() {
    try {
      const orders = await readJSONFile(config.files.orders);
      const activeStates = ['Pendiente', 'En Preparación', 'Listo para Servir'];
      const activeOrders = orders.filter(o => activeStates.includes(o.estado));
      return activeOrders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } catch (error) {
      throw new Error(`Error obteniendo pedidos activos: ${error.message}`);
    }
  }

  /**
   * Actualizar estado de un pedido
   * @param {string} orderId - ID del pedido
   * @param {string} nuevoEstado - Nuevo estado
   * @param {string} cocineroId - ID del cocinero (opcional)
   * @param {string} cocineroNombre - Nombre del cocinero (opcional)
   * @returns {Promise<Object>} - Pedido actualizado
   */
  static async updateEstado(orderId, nuevoEstado, cocineroId = null, cocineroNombre = null) {
    try {
      const orders = await readJSONFile(config.files.orders);
      
      // Buscar el pedido
      const orderIndex = orders.findIndex(o => o.id === orderId);
      
      if (orderIndex === -1) {
        throw new Error('Pedido no encontrado');
      }

      // Actualizar el pedido
      orders[orderIndex].estado = nuevoEstado;
      orders[orderIndex].updatedAt = new Date().toISOString();
      
      // Si se proporciona cocinero, asignarlo (cuando acepta el pedido)
      if (cocineroId) {
        orders[orderIndex].cocineroId = cocineroId;
        orders[orderIndex].cocineroNombre = cocineroNombre;
      }

      // Guardar cambios
      await writeJSONFile(config.files.orders, orders);

      return orders[orderIndex];
      
    } catch (error) {
      throw new Error(`Error actualizando estado: ${error.message}`);
    }
  }

  /**
   * Eliminar un pedido (opcional, para futuras extensiones)
   * @param {string} orderId - ID del pedido
   * @returns {Promise<boolean>} - True si se eliminó
   */
  static async delete(orderId) {
    try {
      const orders = await readJSONFile(config.files.orders);
      
      const orderIndex = orders.findIndex(o => o.id === orderId);
      
      if (orderIndex === -1) {
        throw new Error('Pedido no encontrado');
      }

      // Eliminar el pedido
      orders.splice(orderIndex, 1);
      
      // Guardar cambios
      await writeJSONFile(config.files.orders, orders);

      return true;
      
    } catch (error) {
      throw new Error(`Error eliminando pedido: ${error.message}`);
    }
  }

  /**
   * Actualizar notas de un pedido
   * @param {string} orderId - ID del pedido
   * @param {string} notas - Nuevas notas
   * @returns {Promise<Object>} - Pedido actualizado
   */
  static async updateNotas(orderId, notas) {
    try {
      const orders = await readJSONFile(config.files.orders);
      
      const orderIndex = orders.findIndex(o => o.id === orderId);
      
      if (orderIndex === -1) {
        throw new Error('Pedido no encontrado');
      }

      orders[orderIndex].notas = notas;
      orders[orderIndex].updatedAt = new Date().toISOString();

      await writeJSONFile(config.files.orders, orders);

      return orders[orderIndex];
      
    } catch (error) {
      throw new Error(`Error actualizando notas: ${error.message}`);
    }
  }
}

module.exports = Order;