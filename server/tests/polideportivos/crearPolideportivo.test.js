import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import app from '../../src/app.js';
import Polideportivo from '../../src/models/Polideportivo.js';
import User from '../../src/models/User.js';

const BASE_URI = 'mongodb://127.0.0.1:27017/cata_test_polideportivos_crear';

const polideportivoPayload = {
  nombre: 'Polideportivo Municipal',
  direccion: 'Calle Mayor, 1',
  ciudad: 'Cádiz',
};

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

  await request(app).post('/api/auth/register').send(usuarioPayload);

  const loginRes = await request(app)
    .post('/api/auth/login')
    .send({ email: usuarioPayload.email, password: usuarioPayload.password });

  cookie = loginRes.headers['set-cookie'][0];
});

describe('POST /api/polideportivos', () => {
  it('crea un polideportivo válido y normaliza el nombre a minúsculas', async () => {
    const res = await request(app)
      .post('/api/polideportivos')
      .set('Cookie', cookie)
      .send(polideportivoPayload)
      .expect(201);

    expect(res.body.message).toBe('Polideportivo registrado correctamente');
    expect(res.body.polideportivo.nombre).toBe('polideportivo municipal');
    expect(res.body.polideportivo.direccion).toBe(polideportivoPayload.direccion);
    expect(res.body.polideportivo.ciudad).toBe(polideportivoPayload.ciudad);
    expect(res.body.polideportivo.disponible).toBe(true);

    const creado = await Polideportivo.findById(res.body.polideportivo.id);
    expect(creado).toBeTruthy();
    expect(creado.nombre).toBe('polideportivo municipal');
  });

  it('rechaza duplicado por nombre normalizado con 409 y mensaje exacto', async () => {
    await request(app)
      .post('/api/polideportivos')
      .set('Cookie', cookie)
      .send(polideportivoPayload)
      .expect(201);

    const res = await request(app)
      .post('/api/polideportivos')
      .set('Cookie', cookie)
      .send({ ...polideportivoPayload, nombre: polideportivoPayload.nombre.toUpperCase() })
      .expect(409);

    expect(res.body.error).toBe('Ya existe este polideportivo');
  });

  it('rechaza campos obligatorios faltantes con 400', async () => {
    const res = await request(app)
      .post('/api/polideportivos')
      .set('Cookie', cookie)
      .send({})
      .expect(400);

    expect(res.body.error).toBeDefined();
  });

  it('rechaza nombre vacío con 400', async () => {
    const res = await request(app)
      .post('/api/polideportivos')
      .set('Cookie', cookie)
      .send({ ...polideportivoPayload, nombre: '   ' })
      .expect(400);

    expect(res.body.error).toBeDefined();
  });

  it('rechaza el acceso sin sesión válida con 401', async () => {
    const res = await request(app)
      .post('/api/polideportivos')
      .send(polideportivoPayload)
      .expect(401);

    expect(res.body.error).toBeDefined();
  });
});
