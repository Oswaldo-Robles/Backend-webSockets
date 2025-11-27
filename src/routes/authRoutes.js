/**
 * Rutas relacionadas con autenticación de usuarios.
 */

const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { isAuthenticated } = require('../middleware/authMiddleware');

/**
 * POST /api/auth/login
 * Login de usuario
 * Body: { username, password }
 */
router.post('/login', authController.login);

/**
 * POST /api/auth/logout
 * Logout de usuario
 * Requiere autenticación
 */
router.post('/logout', isAuthenticated, authController.logout);

/**
 * GET /api/auth/session
 * Verificar sesión actual
 * No requiere autenticación (retorna si hay o no sesión)
 */
router.get('/session', authController.getSession);

/**
 * GET /api/auth/me
 * Obtener información del usuario actual
 * Requiere autenticación
 */
router.get('/me', isAuthenticated, authController.getCurrentUser);

module.exports = router;