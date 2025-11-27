/**
 * Controlador para manejar autenticación de usuarios.
 * Incluye login, logout y verificación de sesión.
 */
const User = require('../models/user.js');

/**
 * Login de usuario
 * POST /api/auth/login
 * Body: { username, password }
 */
async function login(req, res) {
  try {
    const { username, password } = req.body;
    
    // Validar que vengan los datos
    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: 'Username y password son requeridos'
      });
    }
    
    // Validar credenciales usando el modelo User
    const user = await User.validateCredentials(username, password);
    
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Credenciales inválidas'
      });
    }
    
    // Guardar usuario en la sesión
    req.session.user = user;
    
    // Retornar éxito con datos del usuario
    return res.status(200).json({
      success: true,
      message: 'Login exitoso',
      user: user
    });
    
  } catch (error) {
    console.error('Error en login:', error);
    return res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
}

/**
 * Logout de usuario
 * POST /api/auth/logout
 */
function logout(req, res) {
  // Destruir la sesión
  req.session.destroy((err) => {
    if (err) {
      console.error('Error destruyendo sesión:', err);
      return res.status(500).json({
        success: false,
        message: 'Error al cerrar sesión'
      });
    }
    
    return res.status(200).json({
      success: true,
      message: 'Logout exitoso'
    });
  });
}

/**
 * Verificar sesión actual
 * GET /api/auth/session
 */
function getSession(req, res) {
  // Verificar si hay sesión activa
  if (req.session && req.session.user) {
    return res.status(200).json({
      success: true,
      authenticated: true,
      user: req.session.user
    });
  }
  
  return res.status(200).json({
    success: true,
    authenticated: false,
    user: null
  });
}

/**
 * Obtener información del usuario actual
 * GET /api/auth/me
 */
function getCurrentUser(req, res) {
  if (req.session && req.session.user) {
    return res.status(200).json({
      success: true,
      user: req.session.user
    });
  }
  
  return res.status(401).json({
    success: false,
    message: 'No autenticado'
  });
}

module.exports = {
  login,
  logout,
  getSession,
  getCurrentUser
};