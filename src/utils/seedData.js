/**
 * Script para resetear los archivos JSON con datos de prueba.
 * Útil durante el desarrollo para volver al estado inicial.
 * 
 * Ejecutar con: npm run seed
 */

const bcrypt = require('bcrypt');
const { writeJSONFile } = require('./fileManager');
const config = require('../config/config');

async function seedData() {
  try {
    console.log('🌱 Iniciando seed de datos...\n');

    // 1. Crear contraseña encriptada (123456)
    const hashedPassword = await bcrypt.hash('123456', config.bcrypt.saltRounds);
    
    // 2. Crear usuarios
    const users = [
      {
        id: 'user_1',
        username: 'mozo1',
        password: hashedPassword,
        role: 'mozo',
        name: 'Carlos Pérez',
        createdAt: new Date().toISOString()
      },
      {
        id: 'user_2',
        username: 'mozo2',
        password: hashedPassword,
        role: 'mozo',
        name: 'María López',
        createdAt: new Date().toISOString()
      },
      {
        id: 'user_3',
        username: 'cocinero1',
        password: hashedPassword,
        role: 'cocinero',
        name: 'Ana García',
        createdAt: new Date().toISOString()
      },
      {
        id: 'user_4',
        username: 'cocinero2',
        password: hashedPassword,
        role: 'cocinero',
        name: 'José Ramírez',
        createdAt: new Date().toISOString()
      }
    ];

    await writeJSONFile(config.files.users, users);
    console.log('✅ Usuarios creados: 2 mozos, 2 cocineros');
    console.log('   📝 Todos con contraseña: 123456\n');

    // 3. Resetear pedidos (vacío)
    await writeJSONFile(config.files.orders, []);
    console.log('✅ Archivo de pedidos reseteado (vacío)\n');

    // 4. El menú ya existe, no es necesario recrearlo
    console.log('ℹ️  El archivo menu.json debe crearse manualmente\n');

    console.log('🎉 Seed completado exitosamente!');
    console.log('🚀 Ahora puedes ejecutar: npm run dev');
    
  } catch (error) {
    console.error('❌ Error en seed:', error.message);
    process.exit(1);
  }
}

// Ejecutar el seed
seedData();