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
});

describe('POST /api/auth/register', () => {
  it('registra un usuario válido y devuelve 201 sin contraseña', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send(registerPayload)
      .expect(201);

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
    const res = await request(app)
      .post('/api/auth/register')
      .send(incomplete)
      .expect(400);

    expect(res.body.error).toBeDefined();
  });

  it('rechaza email inválido con 400', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...registerPayload, email: 'no-es-un-email' })
      .expect(400);

    expect(res.body.error).toBeDefined();
  });

  it('rechaza contraseña débil con 400', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...registerPayload, password: 'debil' })
      .expect(400);

    expect(res.body.error).toBeDefined();
  });

  it('rechaza email duplicado con 409', async () => {
    await request(app).post('/api/auth/register').send(registerPayload);
    const res = await request(app)
      .post('/api/auth/register')
      .send(registerPayload)
      .expect(409);

    expect(res.body.error).toBeDefined();
  });

  it('rechaza username duplicado con 409', async () => {
    await request(app).post('/api/auth/register').send(registerPayload);
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...registerPayload, email: 'otro@example.com' })
      .expect(409);

    expect(res.body.error).toBeDefined();
  });

  it('rechaza ciudad faltante con 400', async () => {
    const sinCiudad = { ...registerPayload };
    delete sinCiudad.ciudad;
    const res = await request(app)
      .post('/api/auth/register')
      .send(sinCiudad)
      .expect(400);

    expect(res.body.error).toBeDefined();
  });

  it('rechaza nivel inválido con 400', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...registerPayload, nivel: 'Experto' })
      .expect(400);

    expect(res.body.error).toBeDefined();
  });

  it('rechaza disponibilidadPortero inválida con 400', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...registerPayload, disponibilidadPortero: 'tal_vez' })
      .expect(400);

    expect(res.body.error).toBeDefined();
  });

  it('rechaza acceptedTerms falso con 400', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...registerPayload, acceptedTerms: false })
      .expect(400);

    expect(res.body.error).toBeDefined();
  });

  it('no persiste campos no permitidos (asignación masiva)', async () => {
    await request(app)
      .post('/api/auth/register')
      .send({ ...registerPayload, role: 'admin' })
      .expect(201);

    const creado = await User.findOne({ email: registerPayload.email });
    expect(creado).toBeTruthy();
    expect(creado.role).toBeUndefined();
  });
});
