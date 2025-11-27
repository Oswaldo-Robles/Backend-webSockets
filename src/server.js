/**
 * Punto de entrada principal de la aplicación.
 * Configura Express, Socket.IO, sesiones y rutas.
 */

// ===== IMPORTACIONES =====
const express = require('express');
const http = require('http');
const socketIO = require('socket.io');
const session = require('express-session');
const cors = require('cors');
const path = require('path');
const config = require('./config/config');

// Importar rutas
const authRoutes = require('./routes/authRoutes');
const orderRoutes = require('./routes/orderRoutes');
const menuRoutes = require('./routes/menuRoutes');

// Importar manejador de Socket.IO (lo crearemos después)
const socketHandler = require('./socket/socketHandler');

// ===== INICIALIZACIÓN =====
const app = express();
const server = http.createServer(app); // Servidor HTTP
const io = socketIO(server, {
  cors: {
    origin: '*', // En producción, especificar dominio exacto
    methods: ['GET', 'POST']
  }
});

// ===== MIDDLEWARES GLOBALES =====

// 1. CORS - Permitir peticiones desde el frontend
app.use(cors({
  origin: 'http://127.0.0.1:5500', // Ajustar según tu frontend
  credentials: true // Permitir cookies/sesiones
}));

// 2. Parsear JSON en el body de las peticiones
app.use(express.json());

// 3. Parsear URL-encoded data (formularios)
app.use(express.urlencoded({ extended: true }));

// 4. Configurar sesiones
app.use(session({
  secret: config.session.secret,
  resave: config.session.resave,
  saveUninitialized: config.session.saveUninitialized,
  cookie: {
    maxAge: config.session.maxAge,
    httpOnly: true,
    secure: false // true en producción con HTTPS
  }
}));

// 5. Servir archivos estáticos del frontend (opcional)
// app.use(express.static(path.join(__dirname, '../../frontend')));

// 6. Logging de peticiones (desarrollo)
if (config.env === 'development') {
  app.use((req, res, next) => {
    console.log(`${req.method} ${req.path}`);
    next();
  });
}

// ===== GUARDAR INSTANCIA DE SOCKET.IO =====
// Para poder usarla en los controladores
app.set('io', io);

// ===== RUTAS DE LA API =====

// Ruta de prueba (health check)
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'API del Sistema de Pedidos está funcionando',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
});

// Rutas de autenticación
app.use('/api/auth', authRoutes);

// Rutas de pedidos
app.use('/api/orders', orderRoutes);

// Rutas de menú
app.use('/api/menu', menuRoutes);

// Ruta para errores 404 (no encontrado)
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Ruta no encontrada'
  });
});

// Middleware de manejo de errores global
app.use((err, req, res, next) => {
  console.error('Error no manejado:', err);
  res.status(500).json({
    success: false,
    message: 'Error interno del servidor',
    error: config.env === 'development' ? err.message : undefined
  });
});

// ===== CONFIGURACIÓN DE SOCKET.IO =====
socketHandler(io);

// ===== INICIAR SERVIDOR =====
server.listen(config.port, () => {
  console.log('═══════════════════════════════════════════════════');
  console.log(`🚀 Servidor iniciado en puerto ${config.port}`);
  console.log(`📡 API: http://localhost:${config.port}/api`);
  console.log(`🔌 WebSocket: http://localhost:${config.port}`);
  console.log(`🌍 Entorno: ${config.env}`);
  console.log('═══════════════════════════════════════════════════');
});

// Manejo de errores del servidor
server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`❌ Error: El puerto ${config.port} ya está en uso`);
    console.log('💡 Intenta cambiar el puerto en el archivo .env');
  } else {
    console.error('❌ Error del servidor:', error);
  }
  process.exit(1);
});

// Manejo de cierre graceful
process.on('SIGTERM', () => {
  console.log('\n⚠️  Señal SIGTERM recibida. Cerrando servidor...');
  server.close(() => {
    console.log('✅ Servidor cerrado correctamente');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('\n⚠️  Señal SIGINT recibida (Ctrl+C). Cerrando servidor...');
  server.close(() => {
    console.log('✅ Servidor cerrado correctamente');
    process.exit(0);
  });
});

module.exports = { app, server, io };