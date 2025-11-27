/**
 * Rutas relacionadas con el menú del restaurante.
 */

const express = require('express');
const router = express.Router();
const menuController = require('../controllers/menuController');
const { isAuthenticated } = require('../middleware/authMiddleware');

/**
 * GET /api/menu
 * Obtener menú completo (categorías, platos, mesas)
 * Requiere: Autenticación
 */
router.get('/', isAuthenticated, menuController.getMenu);

/**
 * GET /api/menu/categorias
 * Obtener todas las categorías
 * Requiere: Autenticación
 */
router.get('/categorias', isAuthenticated, menuController.getCategorias);

/**
 * GET /api/menu/platos
 * Obtener todos los platos
 * Requiere: Autenticación
 */
router.get('/platos', isAuthenticated, menuController.getAllPlatos);

/**
 * GET /api/menu/mesas
 * Obtener todas las mesas disponibles
 * Requiere: Autenticación
 */
router.get('/mesas', isAuthenticated, menuController.getMesas);

/**
 * GET /api/menu/search?q=query
 * Buscar platos por nombre o descripción
 * Requiere: Autenticación
 */
router.get('/search', isAuthenticated, menuController.searchPlatos);

module.exports = router;