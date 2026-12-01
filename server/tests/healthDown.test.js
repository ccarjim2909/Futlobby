import { it } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';

it('GET /api/health devuelve 503 cuando no hay conexión a MongoDB', async () => {
  await request(app).get('/api/health').expect(503, { status: 'error', db: 'down' });
});
