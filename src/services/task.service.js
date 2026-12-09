const db = require('../config/db');

/**
 * Transforma una fila de SQLite a la estructura del dominio,
 * convirtiendo 'completed' (0 o 1) a valor booleano.
 * @param {Object|null} task 
 * @returns {Object|null}
 */
const formatTask = (task) => {
  if (!task) return null;
  return {
    ...task,
    completed: Boolean(task.completed)
  };
};

/**
 * Obtiene todas las tareas.
 * @returns {Promise<Array>}
 */
const getAllTasks = async () => {
  const tasks = await db('tasks').select('*').orderBy('id', 'asc');
  return tasks.map(formatTask);
};

/**
 * Obtiene una tarea por su ID.
 * @param {number|string} id 
 * @returns {Promise<Object|null>}
 */
const getTaskById = async (id) => {
  const task = await db('tasks').where({ id }).first();
  return formatTask(task);
};

/**
 * Crea una nueva tarea.
 * @param {Object} taskData
 * @param {string} taskData.title
 * @param {string} [taskData.description]
 * @param {boolean|number} [taskData.completed]
 * @returns {Promise<Object>}
 */
const createTask = async ({ title, description, completed }) => {
  const taskToInsert = {
    title,
    description: description !== undefined ? description : null,
    completed: completed ? 1 : 0
  };

  const [id] = await db('tasks').insert(taskToInsert);
  const createdTask = await db('tasks').where({ id }).first();
  return formatTask(createdTask);
};

/**
 * Actualiza una tarea existente.
 * @param {number|string} id 
 * @param {Object} data 
 * @param {string} [data.title]
 * @param {string} [data.description]
 * @param {boolean|number} [data.completed]
 * @returns {Promise<Object|null>} Retorna la tarea actualizada o null si no existe.
 */
const updateTask = async (id, data) => {
  const existing = await db('tasks').where({ id }).first();
  if (!existing) {
    return null;
  }

  const updateData = {};
  if (data.title !== undefined) {
    updateData.title = data.title;
  }
  if (data.description !== undefined) {
    updateData.description = data.description;
  }
  if (data.completed !== undefined) {
    updateData.completed = data.completed ? 1 : 0;
  }

  if (Object.keys(updateData).length > 0) {
    await db('tasks').where({ id }).update(updateData);
  }

  const updatedTask = await db('tasks').where({ id }).first();
  return formatTask(updatedTask);
};

/**
 * Elimina una tarea por su ID.
 * @param {number|string} id 
 * @returns {Promise<boolean>} Retorna true si se eliminó, false si no se encontró.
 */
const deleteTask = async (id) => {
  const deletedCount = await db('tasks').where({ id }).del();
  return deletedCount > 0;
};

module.exports = {
  formatTask,
  getAllTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask
};
