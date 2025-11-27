/**
 * Modelo para manejar operaciones relacionadas con el menú del restaurante.
 * Incluye obtención de platos, categorías y mesas.
 */

const { readJSONFile } = require('../utils/fileManager');
const config = require('../config/config');

class Menu {
  /**
   * Obtener el menú completo (categorías y platos)
   * @returns {Promise<Object>} - Menú completo
   */
  static async getMenu() {
    try {
      const menu = await readJSONFile(config.files.menu);
      return menu;
    } catch (error) {
      throw new Error(`Error obteniendo menú: ${error.message}`);
    }
  }

  /**
   * Obtener todas las categorías con sus platos
   * @returns {Promise<Array>} - Array de categorías
   */
  static async getCategorias() {
    try {
      const menu = await readJSONFile(config.files.menu);
      return menu.categorias || [];
    } catch (error) {
      throw new Error(`Error obteniendo categorías: ${error.message}`);
    }
  }

  /**
   * Obtener platos de una categoría específica
   * @param {string} categoriaNombre - Nombre de la categoría
   * @returns {Promise<Array>} - Array de platos
   */
  static async getPlatosByCategoria(categoriaNombre) {
    try {
      const menu = await readJSONFile(config.files.menu);
      const categoria = menu.categorias.find(c => c.nombre === categoriaNombre);
      return categoria ? categoria.platos : [];
    } catch (error) {
      throw new Error(`Error obteniendo platos por categoría: ${error.message}`);
    }
  }

  /**
   * Obtener un plato específico por ID
   * @param {string} platoId - ID del plato
   * @returns {Promise<Object|null>} - Plato encontrado o null
   */
  static async getPlatoById(platoId) {
    try {
      const menu = await readJSONFile(config.files.menu);
      
      // Buscar en todas las categorías
      for (const categoria of menu.categorias) {
        const plato = categoria.platos.find(p => p.id === platoId);
        if (plato) {
          return {
            ...plato,
            categoria: categoria.nombre
          };
        }
      }
      
      return null;
    } catch (error) {
      throw new Error(`Error buscando plato: ${error.message}`);
    }
  }

  /**
   * Obtener todos los platos (sin importar la categoría)
   * @returns {Promise<Array>} - Array de todos los platos
   */
  static async getAllPlatos() {
    try {
      const menu = await readJSONFile(config.files.menu);
      
      // Aplanar el array de platos de todas las categorías
      const todosLosPlatos = menu.categorias.reduce((acc, categoria) => {
        const platosConCategoria = categoria.platos.map(plato => ({
          ...plato,
          categoria: categoria.nombre
        }));
        return [...acc, ...platosConCategoria];
      }, []);
      
      return todosLosPlatos;
    } catch (error) {
      throw new Error(`Error obteniendo todos los platos: ${error.message}`);
    }
  }

  /**
   * Obtener todas las mesas disponibles
   * @returns {Promise<Array>} - Array de mesas
   */
  static async getMesas() {
    try {
      const menu = await readJSONFile(config.files.menu);
      return menu.mesas || [];
    } catch (error) {
      throw new Error(`Error obteniendo mesas: ${error.message}`);
    }
  }

  /**
   * Buscar platos por nombre (búsqueda parcial)
   * @param {string} query - Término de búsqueda
   * @returns {Promise<Array>} - Platos que coinciden
   */
  static async searchPlatos(query) {
    try {
      const todosLosPlatos = await this.getAllPlatos();
      
      const queryLower = query.toLowerCase();
      
      return todosLosPlatos.filter(plato => 
        plato.nombre.toLowerCase().includes(queryLower) ||
        plato.descripcion.toLowerCase().includes(queryLower)
      );
    } catch (error) {
      throw new Error(`Error buscando platos: ${error.message}`);
    }
  }
}

module.exports = Menu;