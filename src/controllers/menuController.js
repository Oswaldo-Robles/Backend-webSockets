/**
 * Controlador para manejar operaciones relacionadas con el menú.
 */

const Menu = require('../models/Menu');

/**
 * Obtener menú completo
 * GET /api/menu
 */
async function getMenu(req, res) {
  try {
    const menu = await Menu.getMenu();
    
    return res.status(200).json({
      success: true,
      menu: menu
    });
    
  } catch (error) {
    console.error('Error obteniendo menú:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al obtener menú'
    });
  }
}

/**
 * Obtener todas las categorías
 * GET /api/menu/categorias
 */
async function getCategorias(req, res) {
  try {
    const categorias = await Menu.getCategorias();
    
    return res.status(200).json({
      success: true,
      categorias: categorias
    });
    
  } catch (error) {
    console.error('Error obteniendo categorías:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al obtener categorías'
    });
  }
}

/**
 * Obtener todos los platos
 * GET /api/menu/platos
 */
async function getAllPlatos(req, res) {
  try {
    const platos = await Menu.getAllPlatos();
    
    return res.status(200).json({
      success: true,
      platos: platos
    });
    
  } catch (error) {
    console.error('Error obteniendo platos:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al obtener platos'
    });
  }
}

/**
 * Obtener mesas disponibles
 * GET /api/menu/mesas
 */
async function getMesas(req, res) {
  try {
    const mesas = await Menu.getMesas();
    
    return res.status(200).json({
      success: true,
      mesas: mesas
    });
    
  } catch (error) {
    console.error('Error obteniendo mesas:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al obtener mesas'
    });
  }
}

/**
 * Buscar platos
 * GET /api/menu/search?q=query
 */
async function searchPlatos(req, res) {
  try {
    const { q } = req.query;
    
    if (!q) {
      return res.status(400).json({
        success: false,
        message: 'Query de búsqueda requerido'
      });
    }
    
    const platos = await Menu.searchPlatos(q);
    
    return res.status(200).json({
      success: true,
      platos: platos
    });
    
  } catch (error) {
    console.error('Error buscando platos:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al buscar platos'
    });
  }
}

module.exports = {
  getMenu,
  getCategorias,
  getAllPlatos,
  getMesas,
  searchPlatos
};