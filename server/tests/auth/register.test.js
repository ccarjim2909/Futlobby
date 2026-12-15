import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import mongoose from 'mongoose';
import app from '../../src/app.js';
import User from '../../src/models/User.js';
import { csrfRequest } from '../helpers/csrf.js';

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
});

describe('POST /api/auth/register', () => {
  it('registra un usuario válido y devuelve 201 sin contraseña', async () => {
    const res = await csrfRequest(app, 'post', '/api/auth/register', registerPayload);
    expect(res.status).toBe(201);

    expect(res.body).toEqual({ message: 'Usuario registrado correctamente' });
    expect(res.body.password).toBeUndefined();

    const creado = await User.findOne({ email: registerPayload.email });
    expect(creado).toBeTruthy();
    expect(creado.password).toBeUndefined();
  });

  it('rechaza campos obligatorios faltantes con 400', async () => {
    const incomplete = {
      name: registerPayload.name,
      username: registerPayload.username,
      email: registerPayload.email,
    };
    const res = await csrfRequest(app, 'post', '/api/auth/register', incomplete);
    expect(res.status).toBe(400);

    expect(res.body.error).toBeDefined();
  });

  it('rechaza email inválido con 400', async () => {
    const res = await csrfRequest(
      app,
      'post',
      '/api/auth/register',
      { ...registerPayload, email: 'no-es-un-email' },
    );
    expect(res.status).toBe(400);

    expect(res.body.error).toBeDefined();
  });

  it('rechaza contraseña débil con 400', async () => {
    const res = await csrfRequest(
      app,
      'post',
      '/api/auth/register',
      { ...registerPayload, password: 'debil' },
    );
    expect(res.status).toBe(400);

    expect(res.body.error).toBeDefined();
  });

  it('rechaza email duplicado con 409', async () => {
    await csrfRequest(app, 'post', '/api/auth/register', registerPayload);
    const res = await csrfRequest(app, 'post', '/api/auth/register', registerPayload);
    expect(res.status).toBe(409);

    expect(res.body.error).toBeDefined();
  });

  it('rechaza username duplicado con 409', async () => {
    await csrfRequest(app, 'post', '/api/auth/register', registerPayload);
    const res = await csrfRequest(
      app,
      'post',
      '/api/auth/register',
      { ...registerPayload, email: 'otro@example.com' },
    );
    expect(res.status).toBe(409);

    expect(res.body.error).toBeDefined();
  });

  it('rechaza ciudad faltante con 400', async () => {
    const sinCiudad = { ...registerPayload };
    delete sinCiudad.ciudad;
    const res = await csrfRequest(app, 'post', '/api/auth/register', sinCiudad);
    expect(res.status).toBe(400);

    expect(res.body.error).toBeDefined();
  });

  it('rechaza nivel inválido con 400', async () => {
    const res = await csrfRequest(
      app,
      'post',
      '/api/auth/register',
      { ...registerPayload, nivel: 'Experto' },
    );
    expect(res.status).toBe(400);

    expect(res.body.error).toBeDefined();
  });

  it('rechaza disponibilidadPortero inválida con 400', async () => {
    const res = await csrfRequest(
      app,
      'post',
      '/api/auth/register',
      { ...registerPayload, disponibilidadPortero: 'tal_vez' },
    );
    expect(res.status).toBe(400);

    expect(res.body.error).toBeDefined();
  });

  it('rechaza acceptedTerms falso con 400', async () => {
    const res = await csrfRequest(
      app,
      'post',
      '/api/auth/register',
      { ...registerPayload, acceptedTerms: false },
    );
    expect(res.status).toBe(400);

    expect(res.body.error).toBeDefined();
  });

  it('no persiste campos no permitidos (asignación masiva)', async () => {
    const res = await csrfRequest(app, 'post', '/api/auth/register', {
      ...registerPayload,
      role: 'admin',
    });
    expect(res.status).toBe(201);

    const creado = await User.findOne({ email: registerPayload.email });
    expect(creado).toBeTruthy();
    expect(creado.role).toBeUndefined();
  });
});
