/**
 * Middleware para proteger rutas que requieren autenticación.
 * Verifica que el usuario tenga una sesión activa.
 */

/**
 * Verificar si el usuario está autenticado
 */
function isAuthenticated(req, res, next) {
  // Verificar si existe una sesión con usuario
  if (req.session && req.session.user) {
    // Usuario autenticado, continuar
    return next();
  }
  
  // No autenticado, retornar error 401
  return res.status(401).json({
    success: false,
    message: 'No autenticado. Por favor inicie sesión.'
  });
}

/**
 * Verificar si el usuario tiene un rol específico
 * @param {string} role - Rol requerido ('mozo' o 'cocinero')
 */
function hasRole(role) {
  return (req, res, next) => {
    // Primero verificar que esté autenticado
    if (!req.session || !req.session.user) {
      return res.status(401).json({
        success: false,
        message: 'No autenticado.'
      });
    }
    
    // Verificar el rol
    if (req.session.user.role !== role) {
      return res.status(403).json({
        success: false,
        message: `Acceso denegado. Se requiere rol: ${role}`
      });
    }
    
    // Usuario tiene el rol correcto
    next();
  };
}

/**
 * Verificar si el usuario es mozo
 */
function isMozo(req, res, next) {
  return hasRole('mozo')(req, res, next);
}

/**
 * Verificar si el usuario es cocinero
 */
function isCocinero(req, res, next) {
  return hasRole('cocinero')(req, res, next);
}

module.exports = {
  isAuthenticated,
  hasRole,
  isMozo,
  isCocinero
};