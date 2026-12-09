const taskService = require('../services/task.service');

const MAX_TITLE_LENGTH = 150;
const MAX_DESCRIPTION_LENGTH = 1000;

/**
 * Comprueba que el identificador sea un entero positivo.
 * @param {string|number} id
 * @returns {boolean}
 */
const isValidId = (id) => /^\d+$/.test(String(id)) && Number(id) > 0;

/**
 * Valida los campos opcionales comunes de una tarea (description y completed).
 * @param {Object} body
 * @returns {string|null} Mensaje de error o null si es válido.
 */
const validateCommonFields = ({ description, completed }) => {
  if (description !== undefined && description !== null) {
    if (typeof description !== 'string') {
      return 'Description must be a string';
    }
    if (description.length > MAX_DESCRIPTION_LENGTH) {
      return `Description cannot exceed ${MAX_DESCRIPTION_LENGTH} characters`;
    }
  }

  if (completed !== undefined && typeof completed !== 'boolean') {
    return 'Completed must be a boolean';
  }

  return null;
};

/**
 * Obtener todas las tareas.
 * GET /api/v1/tasks
 */
const getAllTasks = async (req, res, next) => {
  try {
    const tasks = await taskService.getAllTasks();
    return res.status(200).json(tasks);
  } catch (error) {
    next(error);
  }
};

/**
 * Obtener una tarea por ID.
 * GET /api/v1/tasks/:id
 */
const getTaskById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidId(id)) {
      return res.status(400).json({ error: 'Invalid task ID' });
    }

    const task = await taskService.getTaskById(id);

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    return res.status(200).json(task);
  } catch (error) {
    next(error);
  }
};

/**
 * Crear una nueva tarea.
 * POST /api/v1/tasks
 */
const createTask = async (req, res, next) => {
  try {
    const { title, description, completed } = req.body;

    if (!title || typeof title !== 'string' || title.trim() === '') {
      return res.status(400).json({ error: 'Title is required and cannot be empty' });
    }

    const trimmedTitle = title.trim();
    if (trimmedTitle.length > MAX_TITLE_LENGTH) {
      return res.status(400).json({ error: `Title cannot exceed ${MAX_TITLE_LENGTH} characters` });
    }

    const commonError = validateCommonFields({ description, completed });
    if (commonError) {
      return res.status(400).json({ error: commonError });
    }

    const newTask = await taskService.createTask({
      title: trimmedTitle,
      description,
      completed
    });

    return res.status(201).json(newTask);
  } catch (error) {
    next(error);
  }
};

/**
 * Actualizar una tarea existente.
 * PUT /api/v1/tasks/:id
 */
const updateTask = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidId(id)) {
      return res.status(400).json({ error: 'Invalid task ID' });
    }

    const { title, description, completed } = req.body;

    if (title !== undefined && (typeof title !== 'string' || title.trim() === '')) {
      return res.status(400).json({ error: 'Title cannot be empty' });
    }

    if (title !== undefined && title.trim().length > MAX_TITLE_LENGTH) {
      return res.status(400).json({ error: `Title cannot exceed ${MAX_TITLE_LENGTH} characters` });
    }

    const commonError = validateCommonFields({ description, completed });
    if (commonError) {
      return res.status(400).json({ error: commonError });
    }

    const payload = {};
    if (title !== undefined) payload.title = title.trim();
    if (description !== undefined) payload.description = description;
    if (completed !== undefined) payload.completed = completed;

    const updatedTask = await taskService.updateTask(id, payload);

    if (!updatedTask) {
      return res.status(404).json({ error: 'Task not found' });
    }

    return res.status(200).json(updatedTask);
  } catch (error) {
    next(error);
  }
};

/**
 * Eliminar una tarea por ID.
 * DELETE /api/v1/tasks/:id
 */
const deleteTask = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidId(id)) {
      return res.status(400).json({ error: 'Invalid task ID' });
    }

    const deleted = await taskService.deleteTask(id);

    if (!deleted) {
      return res.status(404).json({ error: 'Task not found' });
    }

    return res.status(204).send();
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask
};
