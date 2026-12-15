import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import app from '../../src/app.js';
import Polideportivo from '../../src/models/Polideportivo.js';
import User from '../../src/models/User.js';
import { csrfRequest } from '../helpers/csrf.js';

const BASE_URI = 'mongodb://127.0.0.1:27017/cata_test_polideportivos_listar';

const usuarioPayload = {
  name: 'Organizador Test',
  username: 'organizadortest',
  email: 'organizador@test.com',
  password: 'Aa1!bbbb',
  ciudad: 'Cádiz',
  nivel: 'Principiante',
  disponibilidadPortero: 'no',
  acceptedTerms: true,
};

let cookie;

beforeAll(async () => {
  await mongoose.connect(BASE_URI);
});

afterAll(async () => {
  await mongoose.disconnect();
});

beforeEach(async () => {
  await User.deleteMany({});
  await Polideportivo.deleteMany({});

  await csrfRequest(app, 'post', '/api/auth/register', usuarioPayload);

  const loginRes = await csrfRequest(app, 'post', '/api/auth/login', {
    email: usuarioPayload.email,
    password: usuarioPayload.password,
  });

  cookie = loginRes.headers['set-cookie'][0];
});

describe('GET /api/polideportivos', () => {
  it('lista solo polideportivos disponibles', async () => {
    const res = await csrfRequest(app, 'post', '/api/polideportivos', {
      nombre: 'Polideportivo A',
      direccion: 'Calle 1',
      ciudad: 'Cádiz',
    }, [cookie]);
    expect(res.status).toBe(201);

    const res2 = await csrfRequest(app, 'post', '/api/polideportivos', {
      nombre: 'Polideportivo B',
      direccion: 'Calle 2',
      ciudad: 'Sevilla',
    }, [cookie]);
    expect(res2.status).toBe(201);

    await Polideportivo.create({
      nombre: 'polideportivo cerrado',
      direccion: 'Calle 3',
      ciudad: 'Madrid',
      disponible: false,
    });

    const listRes = await request(app)
      .get('/api/polideportivos')
      .set('Cookie', cookie)
      .expect(200);

    expect(listRes.body.polideportivos).toHaveLength(2);
    expect(
      listRes.body.polideportivos.some((p) => p.nombre === 'polideportivo a'),
    ).toBe(true);
    expect(
      listRes.body.polideportivos.some((p) => p.nombre === 'polideportivo b'),
    ).toBe(true);
    expect(
      listRes.body.polideportivos.some((p) => p.nombre === 'polideportivo cerrado'),
    ).toBe(false);
  });

  it('rechaza el acceso sin sesión válida con 401', async () => {
    const res = await request(app)
      .get('/api/polideportivos')
      .expect(401);

    expect(res.body.error).toBeDefined();
  });
});
