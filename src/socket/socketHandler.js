/**
 * Manejador de eventos de Socket.IO para comunicación en tiempo real.
 */

function socketHandler(io) {
  // Evento cuando un cliente se conecta
  io.on('connection', (socket) => {
    console.log(`✅ Cliente conectado: ${socket.id}`);
    
    // Evento cuando el cliente se identifica (mozo o cocinero)
    socket.on('identificar', (userData) => {
      console.log(`👤 Usuario identificado: ${userData.name} (${userData.role})`);
      
      // Guardar datos del usuario en el socket
      socket.userData = userData;
      
      // Unir al socket a una "room" según su rol
      if (userData.role === 'mozo') {
        socket.join('mozos');
      } else if (userData.role === 'cocinero') {
        socket.join('cocineros');
      }
      
      // Confirmar identificación
      socket.emit('identificado', {
        success: true,
        message: `Conectado como ${userData.role}`
      });
    });
    
    // Evento cuando se crea un nuevo pedido (desde el controlador)
    // Este evento se emitirá con io.emit() desde orderController
    
    // Evento cuando se actualiza el estado de un pedido (desde el controlador)
    // Este evento se emitirá con io.emit() desde orderController
    
    // Evento cuando un cliente se desconecta
    socket.on('disconnect', () => {
      console.log(`❌ Cliente desconectado: ${socket.id}`);
    });
    
    // Manejo de errores
    socket.on('error', (error) => {
      console.error('❌ Error en socket:', error);
    });
  });
}

module.exports = socketHandler;