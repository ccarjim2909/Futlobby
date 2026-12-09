import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import app from '../../src/app.js';
import User from '../../src/models/User.js';

const BASE_URI = 'mongodb://127.0.0.1:27017/cata_test_login';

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

describe('POST /api/auth/login', () => {
  it('inicia sesión con credenciales correctas y devuelve cookie HttpOnly', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: registerPayload.email,
        password: registerPayload.password,
      })
      .expect(200);

    expect(res.body.message).toBe('Sesión iniciada correctamente');

    const cookies = res.headers['set-cookie'];
    expect(cookies).toBeDefined();
    const tokenCookie = cookies.find((c) => c.startsWith('token='));
    expect(tokenCookie).toBeDefined();
    expect(tokenCookie).toContain('HttpOnly');
    expect(tokenCookie).toContain('SameSite=Strict');
  });

  it('rechaza credenciales incorrectas cuando el email no existe con 401', async () => {


    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'noexiste@example.com', password: 'Aa1!bbbb' })
      .expect(401);

    expect(res.body.error).toBe('Credenciales incorrectas');
  });

  it('rechaza credenciales incorrectas cuando la contraseña no coincide con 401', async () => {


    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: registerPayload.email, password: 'Bb2@cccc' })
      .expect(401);

    expect(res.body.error).toBe('Credenciales incorrectas');
  });

  it('rechaza campos obligatorios faltantes con 400', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({})
      .expect(400);

    expect(res.body.error).toBeDefined();
  });

  it('no revela si el email existe al fallar la contraseña', async () => {


    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: registerPayload.email, password: 'Bb2@cccc' })
      .expect(401);

    expect(res.body.error).toBe('Credenciales incorrectas');
  });
});

describe('POST /api/auth/logout', () => {
  it('elimina la cookie de sesión', async () => {


    await request(app)
      .post('/api/auth/login')
      .send({
        email: registerPayload.email,
        password: registerPayload.password,
      });

    const res = await request(app).post('/api/auth/logout').expect(200);

    expect(res.body.message).toBe('Sesión cerrada correctamente');

    const cookies = res.headers['set-cookie'];
    expect(cookies).toBeDefined();
    const tokenCookie = cookies.find((c) => c.startsWith('token='));
    expect(tokenCookie).toBeDefined();
    expect(
      tokenCookie.includes('Max-Age=0') ||
        tokenCookie.includes('Expires=Thu, 01 Jan 1970'),
    ).toBe(true);
  });
});
