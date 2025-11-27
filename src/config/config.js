/**
 * Configuración centralizada de la aplicación.
 * Lee las variables de entorno y las exporta para usar en todo el proyecto.
 */

require('dotenv').config();

const config = {
  // Puerto donde correrá el servidor
  port: process.env.PORT || 3000,
  
  // Configuración de sesiones
  session: {
    secret: process.env.SESSION_SECRET || 'secret_key_default',
    maxAge: parseInt(process.env.SESSION_MAX_AGE) || 86400000, // 24 horas en milisegundos
    resave: false,
    saveUninitialized: false
  },
  
  // Rutas de archivos JSON
  files: {
    users: process.env.USERS_FILE || './data/users.json',
    orders: process.env.ORDERS_FILE || './data/orders.json',
    menu: process.env.MENU_FILE || './data/menu.json'
  },
  
  // Configuración de bcrypt
  bcrypt: {
    saltRounds: 10 // Número de rondas para encriptar (10 es el estándar)
  },
  
  // Entorno
  env: process.env.NODE_ENV || 'development'
};

module.exports = config;