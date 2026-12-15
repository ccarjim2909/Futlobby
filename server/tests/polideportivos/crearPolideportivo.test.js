import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import mongoose from 'mongoose';
import app from '../../src/app.js';
import Polideportivo from '../../src/models/Polideportivo.js';
import User from '../../src/models/User.js';
import { csrfRequest } from '../helpers/csrf.js';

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

  await csrfRequest(app, 'post', '/api/auth/register', usuarioPayload);

  const loginRes = await csrfRequest(app, 'post', '/api/auth/login', {
    email: usuarioPayload.email,
    password: usuarioPayload.password,
  });

  cookie = loginRes.headers['set-cookie'][0];
});

describe('POST /api/polideportivos', () => {
  it('crea un polideportivo válido y normaliza el nombre a minúsculas', async () => {
    const res = await csrfRequest(app, 'post', '/api/polideportivos', polideportivoPayload, [
      cookie,
    ]);
    expect(res.status).toBe(201);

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
    await csrfRequest(app, 'post', '/api/polideportivos', polideportivoPayload, [cookie]);

    const res = await csrfRequest(
      app,
      'post',
      '/api/polideportivos',
      { ...polideportivoPayload, nombre: polideportivoPayload.nombre.toUpperCase() },
      [cookie],
    );
    expect(res.status).toBe(409);

    expect(res.body.error).toBe('Ya existe este polideportivo');
  });

  it('rechaza campos obligatorios faltantes con 400', async () => {
    const res = await csrfRequest(app, 'post', '/api/polideportivos', {}, [cookie]);
    expect(res.status).toBe(400);

    expect(res.body.error).toBeDefined();
  });

  it('rechaza nombre vacío con 400', async () => {
    const res = await csrfRequest(
      app,
      'post',
      '/api/polideportivos',
      { ...polideportivoPayload, nombre: '   ' },
      [cookie],
    );
    expect(res.status).toBe(400);

    expect(res.body.error).toBeDefined();
  });

  it('rechaza el acceso sin sesión válida con 401', async () => {
    const res = await csrfRequest(app, 'post', '/api/polideportivos', polideportivoPayload);
    expect(res.status).toBe(401);

    expect(res.body.error).toBeDefined();
  });
});
