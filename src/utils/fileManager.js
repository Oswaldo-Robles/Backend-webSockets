/**
 * Utilidad para leer y escribir archivos JSON de forma segura.
 * Maneja errores y convierte entre objetos JavaScript y JSON.
 */

const fs = require('fs').promises;
const path = require('path');

/**
 * Lee un archivo JSON y lo convierte a objeto JavaScript
 * @param {string} filePath - Ruta del archivo JSON
 * @returns {Promise<any>} - Datos parseados del archivo
 */
async function readJSONFile(filePath) {
  try {
    // Construir ruta absoluta desde la raíz del proyecto
    const absolutePath = path.join(__dirname, '../../', filePath);
    
    // Leer contenido del archivo
    const data = await fs.readFile(absolutePath, 'utf-8');
    
    // Convertir JSON string a objeto JavaScript
    return JSON.parse(data);
  } catch (error) {
    // Si el archivo no existe, retornar array vacío
    if (error.code === 'ENOENT') {
      console.log(`Archivo ${filePath} no existe. Creando uno nuevo...`);
      await writeJSONFile(filePath, []);
      return [];
    }
    
    // Si hay otro error, lanzarlo
    throw new Error(`Error leyendo archivo ${filePath}: ${error.message}`);
  }
}

/**
 * Escribe datos en un archivo JSON
 * @param {string} filePath - Ruta del archivo JSON
 * @param {any} data - Datos a escribir
 * @returns {Promise<void>}
 */
async function writeJSONFile(filePath, data) {
  try {
    // Construir ruta absoluta
    const absolutePath = path.join(__dirname, '../../', filePath);
    
    // Convertir objeto JavaScript a JSON string (con formato legible)
    const jsonData = JSON.stringify(data, null, 2);
    
    // Escribir en el archivo
    await fs.writeFile(absolutePath, jsonData, 'utf-8');
    
    console.log(`Datos guardados correctamente en ${filePath}`);
  } catch (error) {
    throw new Error(`Error escribiendo archivo ${filePath}: ${error.message}`);
  }
}

/**
 * Verifica si un archivo existe
 * @param {string} filePath - Ruta del archivo
 * @returns {Promise<boolean>}
 */
async function fileExists(filePath) {
  try {
    const absolutePath = path.join(__dirname, '../../', filePath);
    await fs.access(absolutePath);
    return true;
  } catch {
    return false;
  }
}

module.exports = {
  readJSONFile,
  writeJSONFile,
  fileExists
};