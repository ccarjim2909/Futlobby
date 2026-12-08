import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import app from '../../src/app.js';
import User from '../../src/models/User.js';

const BASE_URI = 'mongodb://127.0.0.1:27017/cata_test';

const registerPayload = {
  name: 'Juan Pérez',
  username: 'juanperez',
  email: 'juan@example.com',
  password: 'Aa1!bbbb',
  ciudad: 'Cádiz',
  nivel: 'Principiante',
  disponibilidadPortero: 'no',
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

async function iniciarSesion() {
  return request(app)
    .post('/api/auth/login')
    .send({
      email: registerPayload.email,
      password: registerPayload.password,
    });
}

describe('GET /api/auth/me (ruta privada)', () => {
  it('deniega el acceso sin sesión válida con 401', async () => {
    const res = await request(app).get('/api/auth/me').expect(401);
    expect(res.body.error).toBeDefined();
  });

  it('devuelve los datos del usuario autenticado con sesión válida', async () => {
    const agent = request.agent(app);
    await agent
      .post('/api/auth/login')
      .send({
        email: registerPayload.email,
        password: registerPayload.password,
      })
      .expect(200);

    const me = await agent.get('/api/auth/me').expect(200);
    expect(me.body.user).toBeDefined();
    expect(me.body.user.email).toBe(registerPayload.email);
    expect(me.body.user.name).toBe(registerPayload.name);
    expect(me.body.user.password).toBeUndefined();
  });
});
