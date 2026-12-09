/**
 * main.js - Lógica Frontend (Vanilla JS ES6+) para la aplicación de tareas.
 * Consume la API REST (/api/v1/tasks) mediante Fetch API con async/await.
 */

document.addEventListener('DOMContentLoaded', () => {
  const API_URL = '/api/v1/tasks';

  // Elementos del DOM
  const taskForm = document.getElementById('task-form');
  const taskTitleInput = document.getElementById('task-title');
  const taskDescInput = document.getElementById('task-desc');
  const formFeedback = document.getElementById('form-feedback');
  const taskList = document.getElementById('task-list');
  const emptyState = document.getElementById('empty-state');
  const totalCountEl = document.getElementById('total-count');
  const completedCountEl = document.getElementById('completed-count');
  const btnSubmit = document.getElementById('btn-submit-task');

  // Estado local en memoria
  let tasks = [];
  let feedbackTimeout = null;

  /**
   * Crea el icono SVG del botón de eliminar tarea sin usar innerHTML.
   * @returns {SVGSVGElement}
   */
  const createDeleteIcon = () => {
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('width', '18');
    svg.setAttribute('height', '18');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');

    const polyline = document.createElementNS(svgNS, 'polyline');
    polyline.setAttribute('points', '3 6 5 6 21 6');

    const path = document.createElementNS(svgNS, 'path');
    path.setAttribute('d', 'M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2');

    const line1 = document.createElementNS(svgNS, 'line');
    line1.setAttribute('x1', '10');
    line1.setAttribute('y1', '11');
    line1.setAttribute('x2', '10');
    line1.setAttribute('y2', '17');

    const line2 = document.createElementNS(svgNS, 'line');
    line2.setAttribute('x1', '14');
    line2.setAttribute('y1', '11');
    line2.setAttribute('x2', '14');
    line2.setAttribute('y2', '17');

    svg.append(polyline, path, line1, line2);
    return svg;
  };

  /**
   * Construye el elemento <li> de una tarea de forma segura mediante APIs del DOM.
   * @param {Object} task
   * @returns {HTMLLIElement}
   */
  const createTaskElement = (task) => {
    const li = document.createElement('li');
    li.className = `task-item ${task.completed ? 'completed' : ''}`;
    li.dataset.id = task.id;

    const checkboxContainer = document.createElement('div');
    checkboxContainer.className = 'task-checkbox-container';

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'task-checkbox';
    checkbox.dataset.id = task.id;
    checkbox.checked = Boolean(task.completed);
    checkbox.setAttribute('aria-label', 'Marcar como completada');
    checkboxContainer.appendChild(checkbox);

    const contentDiv = document.createElement('div');
    contentDiv.className = 'task-content';

    const titleSpan = document.createElement('span');
    titleSpan.className = 'task-title';
    titleSpan.textContent = task.title ?? '';
    contentDiv.appendChild(titleSpan);

    if (task.description) {
      const descP = document.createElement('p');
      descP.className = 'task-description';
      descP.textContent = task.description;
      contentDiv.appendChild(descP);
    }

    const dateSpan = document.createElement('span');
    dateSpan.className = 'task-date';
    dateSpan.textContent = task.created_at ? new Date(task.created_at).toLocaleString() : '';
    contentDiv.appendChild(dateSpan);

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'btn-delete';
    deleteBtn.dataset.id = task.id;
    deleteBtn.setAttribute('aria-label', 'Eliminar tarea');
    deleteBtn.title = 'Eliminar tarea';
    deleteBtn.appendChild(createDeleteIcon());

    li.append(checkboxContainer, contentDiv, deleteBtn);
    return li;
  };

  /**
   * Muestra mensajes visuales de error o éxito al usuario.
   * @param {string} message 
   * @param {'error'|'success'} type 
   */
  const showFeedback = (message, type = 'error') => {
    if (feedbackTimeout) {
      clearTimeout(feedbackTimeout);
    }

    formFeedback.textContent = message;
    formFeedback.className = `feedback-message ${type}`;
    formFeedback.classList.remove('hidden');

    feedbackTimeout = setTimeout(() => {
      clearFeedback();
    }, 4000);
  };

  /**
   * Oculta el contenedor de mensajes.
   */
  const clearFeedback = () => {
    formFeedback.textContent = '';
    formFeedback.className = 'feedback-message hidden';
  };

  /**
   * Actualiza los contadores de tareas en la interfaz.
   */
  const updateCounters = () => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.completed).length;

    totalCountEl.textContent = `Total: ${total}`;
    completedCountEl.textContent = `Completadas: ${completed}`;
  };

  /**
   * Renderiza la lista de tareas en el DOM.
   */
  const renderTasks = () => {
    taskList.replaceChildren();

    if (tasks.length === 0) {
      emptyState.classList.remove('hidden');
    } else {
      emptyState.classList.add('hidden');

      const fragment = document.createDocumentFragment();
      tasks.forEach((task) => {
        fragment.appendChild(createTaskElement(task));
      });
      taskList.appendChild(fragment);
    }

    updateCounters();
  };

  /**
   * Carga todas las tareas desde el backend (GET /api/v1/tasks).
   */
  const loadTasks = async () => {
    try {
      const response = await fetch(API_URL);
      if (!response.ok) {
        throw new Error('Error al obtener la lista de tareas del servidor');
      }
      tasks = await response.json();
      renderTasks();
    } catch (error) {
      console.error(error);
      showFeedback('No se pudieron cargar las tareas. Verifica la conexión con el servidor.', 'error');
    }
  };

  /**
   * Manejador para crear una nueva tarea (POST /api/v1/tasks).
   */
  const handleCreateTask = async (e) => {
    e.preventDefault();
    clearFeedback();

    const title = taskTitleInput.value.trim();
    const description = taskDescInput.value.trim();

    // Validación visual en el cliente
    if (!title) {
      showFeedback('Por favor, ingresa un título para la tarea.', 'error');
      taskTitleInput.focus();
      return;
    }

    btnSubmit.disabled = true;

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          title,
          description: description || null
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'No se pudo crear la tarea');
      }

      tasks.push(data);
      renderTasks();
      taskForm.reset();
      showFeedback('Tarea agregada exitosamente.', 'success');
      taskTitleInput.focus();
    } catch (error) {
      console.error(error);
      showFeedback(error.message || 'Error al comunicarse con el servidor.', 'error');
    } finally {
      btnSubmit.disabled = false;
    }
  };

  /**
   * Manejador para alternar el estado completado (PUT /api/v1/tasks/:id).
   * @param {number|string} id 
   * @param {boolean} currentStatus 
   */
  const handleToggleTask = async (id, currentStatus) => {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          completed: !currentStatus
        })
      });

      const updatedTask = await response.json();

      if (!response.ok) {
        throw new Error(updatedTask.error || 'No se pudo actualizar el estado de la tarea');
      }

      tasks = tasks.map((t) => (t.id === Number(id) ? updatedTask : t));
      renderTasks();
    } catch (error) {
      console.error(error);
      showFeedback(error.message || 'Error al actualizar la tarea.', 'error');
      renderTasks(); // Revertir visualmente en caso de fallo
    }
  };

  /**
   * Manejador para eliminar una tarea (DELETE /api/v1/tasks/:id).
   * @param {number|string} id 
   */
  const handleDeleteTask = async (id) => {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE'
      });

      if (!response.ok && response.status !== 204) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'No se pudo eliminar la tarea');
      }

      tasks = tasks.filter((t) => t.id !== Number(id));
      renderTasks();
      showFeedback('Tarea eliminada.', 'success');
    } catch (error) {
      console.error(error);
      showFeedback(error.message || 'Error al eliminar la tarea.', 'error');
    }
  };

  // Delegación de eventos en la lista de tareas (Checkbox y Botón Eliminar)
  taskList.addEventListener('click', (e) => {
    const deleteBtn = e.target.closest('.btn-delete');
    if (deleteBtn) {
      const id = deleteBtn.dataset.id;
      handleDeleteTask(id);
      return;
    }
  });

  taskList.addEventListener('change', (e) => {
    if (e.target.classList.contains('task-checkbox')) {
      const id = e.target.dataset.id;
      const task = tasks.find((t) => t.id === Number(id));
      if (task) {
        handleToggleTask(id, task.completed);
      }
    }
  });

  // Evento de envío del formulario
  taskForm.addEventListener('submit', handleCreateTask);

  // Inicialización: cargar tareas existentes
  loadTasks();
});
