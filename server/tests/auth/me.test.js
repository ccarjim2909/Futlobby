import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import app from '../../src/app.js';
import User from '../../src/models/User.js';
import { csrfRequest } from '../helpers/csrf.js';

const BASE_URI = 'mongodb://127.0.0.1:27017/cata_test_me';

const registerPayload = {
  name: 'María López',
  username: 'marialopez',
  email: 'maria@example.com',
  password: 'Bb2@cccc',
  ciudad: 'Sevilla',
  nivel: 'Intermedio',
  disponibilidadPortero: 'si',
  acceptedTerms: true,
};

beforeAll(async () => {
  await mongoose.connect(BASE_URI);
});

afterAll(async () => {
  await mongoose.disconnect();
});

beforeEach(async () => {
  await User.deleteMany({});
  await User.create(registerPayload);
});

describe('GET /api/auth/me (ruta privada)', () => {
  it('deniega el acceso sin sesión válida con 401', async () => {
    const res = await request(app).get('/api/auth/me').expect(401);
    expect(res.body.error).toBeDefined();
  });

  it('devuelve los datos del usuario autenticado con sesión válida', async () => {
    const res = await csrfRequest(app, 'post', '/api/auth/login', {
      email: registerPayload.email,
      password: registerPayload.password,
    });
    expect(res.status).toBe(200);

    const cookie = res.headers['set-cookie'][0];

    const me = await request(app)
      .get('/api/auth/me')
      .set('Cookie', cookie)
      .expect(200);
    expect(me.body.user).toBeDefined();
    expect(me.body.user.email).toBe(registerPayload.email);
    expect(me.body.user.name).toBe(registerPayload.name);
    expect(me.body.user.password).toBeUndefined();
  });
});
