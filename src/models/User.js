/**
 * Modelo para manejar operaciones relacionadas con usuarios.
 * Incluye autenticación, búsqueda y validación.
 */

const bcrypt = require('bcrypt');
const { readJSONFile, writeJSONFile } = require('../utils/fileManager');
const config = require('../config/config');

class User {
  /**
   * Buscar usuario por username
   * @param {string} username - Nombre de usuario
   * @returns {Promise<Object|null>} - Usuario encontrado o null
   */
  static async findByUsername(username) {
    try {
      const users = await readJSONFile(config.files.users);
      const user = users.find(u => u.username === username);
      return user || null;
    } catch (error) {
      throw new Error(`Error buscando usuario: ${error.message}`);
    }
  }

  /**
   * Buscar usuario por ID
   * @param {string} userId - ID del usuario
   * @returns {Promise<Object|null>} - Usuario encontrado o null
   */
  static async findById(userId) {
    try {
      const users = await readJSONFile(config.files.users);
      const user = users.find(u => u.id === userId);
      return user || null;
    } catch (error) {
      throw new Error(`Error buscando usuario por ID: ${error.message}`);
    }
  }

  /**
   * Obtener todos los usuarios
   * @returns {Promise<Array>} - Lista de usuarios
   */
  static async findAll() {
    try {
      const users = await readJSONFile(config.files.users);
      // Remover contraseñas antes de retornar
      return users.map(user => {
        const { password, ...userWithoutPassword } = user;
        return userWithoutPassword;
      });
    } catch (error) {
      throw new Error(`Error obteniendo usuarios: ${error.message}`);
    }
  }

  /**
   * Obtener usuarios por rol
   * @param {string} role - Rol del usuario (mozo, cocinero)
   * @returns {Promise<Array>} - Lista de usuarios con ese rol
   */
  static async findByRole(role) {
    try {
      const users = await readJSONFile(config.files.users);
      const filteredUsers = users.filter(u => u.role === role);
      
      // Remover contraseñas antes de retornar
      return filteredUsers.map(user => {
        const { password, ...userWithoutPassword } = user;
        return userWithoutPassword;
      });
    } catch (error) {
      throw new Error(`Error buscando usuarios por rol: ${error.message}`);
    }
  }

  /**
   * Validar credenciales de usuario
   * @param {string} username - Nombre de usuario
   * @param {string} password - Contraseña en texto plano
   * @returns {Promise<Object|null>} - Usuario si las credenciales son válidas, null si no
   */
  static async validateCredentials(username, password) {
    try {
      // Buscar usuario
      const user = await this.findByUsername(username);
      
      if (!user) {
        return null; // Usuario no encontrado
      }

      // Comparar contraseña usando bcrypt
      // bcrypt.compare compara el texto plano con el hash
      const isValidPassword = await bcrypt.compare(password, user.password);
      
      if (!isValidPassword) {
        return null; // Contraseña incorrecta
      }

      // Credenciales válidas - retornar usuario sin la contraseña
      const { password: _, ...userWithoutPassword } = user;
      return userWithoutPassword;
      
    } catch (error) {
      throw new Error(`Error validando credenciales: ${error.message}`);
    }
  }

  /**
   * Crear un nuevo usuario (opcional para futuras extensiones)
   * @param {Object} userData - Datos del usuario
   * @returns {Promise<Object>} - Usuario creado
   */
  static async create(userData) {
    try {
      const users = await readJSONFile(config.files.users);
      
      // Verificar si el username ya existe
      const existingUser = users.find(u => u.username === userData.username);
      if (existingUser) {
        throw new Error('El username ya existe');
      }

      // Encriptar contraseña
      const hashedPassword = await bcrypt.hash(userData.password, config.bcrypt.saltRounds);

      // Crear nuevo usuario
      const newUser = {
        id: `user_${Date.now()}`,
        username: userData.username,
        password: hashedPassword,
        role: userData.role,
        name: userData.name,
        createdAt: new Date().toISOString()
      };

      // Agregar a la lista y guardar
      users.push(newUser);
      await writeJSONFile(config.files.users, users);

      // Retornar usuario sin contraseña
      const { password, ...userWithoutPassword } = newUser;
      return userWithoutPassword;
      
    } catch (error) {
      throw new Error(`Error creando usuario: ${error.message}`);
    }
  }
}

module.exports = User;