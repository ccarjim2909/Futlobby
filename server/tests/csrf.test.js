import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import mongoose from 'mongoose';
import request from 'supertest';
import app from '../src/app.js';
import User from '../src/models/User.js';
import { obtenerTokenCsrf } from './helpers/csrf.js';

const BASE_URI = 'mongodb://127.0.0.1:27017/cata_test_csrf';

const usuarioPayload = (sufijo) => ({
  name: 'CSRF Test',
  username: `csrfuser${sufijo}`,
  email: `csrf${sufijo}@test.com`,
  password: 'Aa1!bbbb',
  ciudad: 'Cádiz',
  nivel: 'Principiante',
  disponibilidadPortero: 'no',
  acceptedTerms: true,
});

describe('Protección CSRF (POST /api/auth/register)', () => {
  beforeAll(async () => {
    await mongoose.connect(BASE_URI);
  });

  afterAll(async () => {
    await mongoose.disconnect();
  });

  beforeEach(async () => {
    await User.deleteMany({});
  });

  it('rechaza una petición mutante sin cookies ni token CSRF con 403', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send(usuarioPayload(1));

    expect(res.status).toBe(403);
    expect(res.body.error).toBeDefined();
  });

  it('rechaza una petición mutante con cookies pero sin token CSRF con 403', async () => {
    const { cookies } = await obtenerTokenCsrf(app);

    const res = await request(app)
      .post('/api/auth/register')
      .set('Cookie', cookies.map((c) => c.split(';')[0]).join('; '))
      .send(usuarioPayload(2));

    expect(res.status).toBe(403);
    expect(res.body.error).toBeDefined();
  });

  it('acepta una petición mutante con cookies y token CSRF con 201', async () => {
    const { token, cookies } = await obtenerTokenCsrf(app);

    const res = await request(app)
      .post('/api/auth/register')
      .set('Cookie', cookies.map((c) => c.split(';')[0]).join('; '))
      .set('X-CSRF-Token', token)
      .send(usuarioPayload(3));

    expect(res.status).toBe(201);
    expect(res.body.message).toBe('Usuario registrado correctamente');
  });
});
