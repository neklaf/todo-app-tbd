process.env.NODE_ENV = 'test';

const request = require('supertest');
const app = require('../src/app');
const db = require('../src/config/db');

describe('Pruebas funcionales de la API de Tareas (/api/v1/tasks)', () => {
  beforeAll(async () => {
    // Ejecutar migraciones en la base de datos de test (:memory:)
    await db.migrate.latest();
  });

  beforeEach(async () => {
    // Limpiar tabla antes de cada test para aislar las pruebas
    await db('tasks').truncate();
  });

  afterAll(async () => {
    // Cerrar conexión de base de datos
    await db.destroy();
  });

  describe('POST /api/v1/tasks', () => {
    it('debe crear una nueva tarea exitosamente con status 201', async () => {
      const response = await request(app)
        .post('/api/v1/tasks')
        .send({
          title: 'Aprender Knex.js',
          description: 'Estudiar migraciones y queries'
        });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('id');
      expect(response.body.title).toBe('Aprender Knex.js');
      expect(response.body.description).toBe('Estudiar migraciones y queries');
      expect(response.body.completed).toBe(false);
      expect(response.body).toHaveProperty('created_at');
    });

    it('debe permitir crear una tarea con completed en true', async () => {
      const response = await request(app)
        .post('/api/v1/tasks')
        .send({
          title: 'Tarea ya terminada',
          completed: true
        });

      expect(response.status).toBe(201);
      expect(response.body.completed).toBe(true);
    });

    it('debe retornar status 400 si title no es proporcionado', async () => {
      const response = await request(app)
        .post('/api/v1/tasks')
        .send({
          description: 'Sin título'
        });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
    });

    it('debe retornar status 400 si title está vacío o solo contiene espacios', async () => {
      const response = await request(app)
        .post('/api/v1/tasks')
        .send({
          title: '   '
        });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
    });
  });

  describe('GET /api/v1/tasks', () => {
    it('debe retornar una lista vacía cuando no existen tareas con status 200', async () => {
      const response = await request(app).get('/api/v1/tasks');

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBe(0);
    });

    it('debe retornar todas las tareas existentes con completed como booleano', async () => {
      await request(app).post('/api/v1/tasks').send({ title: 'Tarea 1', completed: false });
      await request(app).post('/api/v1/tasks').send({ title: 'Tarea 2', completed: true });

      const response = await request(app).get('/api/v1/tasks');

      expect(response.status).toBe(200);
      expect(response.body.length).toBe(2);
      expect(typeof response.body[0].completed).toBe('boolean');
      expect(typeof response.body[1].completed).toBe('boolean');
      expect(response.body[0].title).toBe('Tarea 1');
      expect(response.body[1].title).toBe('Tarea 2');
    });
  });

  describe('GET /api/v1/tasks/:id', () => {
    it('debe retornar la tarea correspondiente por ID con status 200', async () => {
      const created = await request(app)
        .post('/api/v1/tasks')
        .send({ title: 'Tarea de prueba', description: 'Detalle' });

      const taskId = created.body.id;
      const response = await request(app).get(`/api/v1/tasks/${taskId}`);

      expect(response.status).toBe(200);
      expect(response.body.id).toBe(taskId);
      expect(response.body.title).toBe('Tarea de prueba');
      expect(response.body.description).toBe('Detalle');
      expect(response.body.completed).toBe(false);
    });

    it('debe retornar status 404 si la tarea no existe', async () => {
      const response = await request(app).get('/api/v1/tasks/99999');

      expect(response.status).toBe(404);
      expect(response.body).toHaveProperty('error');
    });
  });

  describe('PUT /api/v1/tasks/:id', () => {
    it('debe actualizar los datos de la tarea con status 200', async () => {
      const created = await request(app)
        .post('/api/v1/tasks')
        .send({ title: 'Original', description: 'Desc original', completed: false });

      const taskId = created.body.id;
      const response = await request(app)
        .put(`/api/v1/tasks/${taskId}`)
        .send({
          title: 'Modificado',
          description: 'Desc modificada',
          completed: true
        });

      expect(response.status).toBe(200);
      expect(response.body.id).toBe(taskId);
      expect(response.body.title).toBe('Modificado');
      expect(response.body.description).toBe('Desc modificada');
      expect(response.body.completed).toBe(true);
    });

    it('debe permitir actualizar únicamente el estado completed', async () => {
      const created = await request(app)
        .post('/api/v1/tasks')
        .send({ title: 'Solo estado', completed: false });

      const taskId = created.body.id;
      const response = await request(app)
        .put(`/api/v1/tasks/${taskId}`)
        .send({ completed: true });

      expect(response.status).toBe(200);
      expect(response.body.completed).toBe(true);
      expect(response.body.title).toBe('Solo estado');
    });

    it('debe retornar 400 si se envía un title vacío en la actualización', async () => {
      const created = await request(app)
        .post('/api/v1/tasks')
        .send({ title: 'Título válido' });

      const taskId = created.body.id;
      const response = await request(app)
        .put(`/api/v1/tasks/${taskId}`)
        .send({ title: '   ' });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
    });

    it('debe retornar status 404 al intentar actualizar una tarea que no existe', async () => {
      const response = await request(app)
        .put('/api/v1/tasks/99999')
        .send({ title: 'No existe' });

      expect(response.status).toBe(404);
      expect(response.body).toHaveProperty('error');
    });
  });

  describe('DELETE /api/v1/tasks/:id', () => {
    it('debe eliminar la tarea existente con status 204', async () => {
      const created = await request(app)
        .post('/api/v1/tasks')
        .send({ title: 'Para borrar' });

      const taskId = created.body.id;
      const deleteResponse = await request(app).delete(`/api/v1/tasks/${taskId}`);

      expect(deleteResponse.status).toBe(204);

      // Verificar que ya no existe
      const getResponse = await request(app).get(`/api/v1/tasks/${taskId}`);
      expect(getResponse.status).toBe(404);
    });

    it('debe retornar status 404 al intentar eliminar una tarea que no existe', async () => {
      const response = await request(app).delete('/api/v1/tasks/99999');

      expect(response.status).toBe(404);
      expect(response.body).toHaveProperty('error');
    });
  });
});
