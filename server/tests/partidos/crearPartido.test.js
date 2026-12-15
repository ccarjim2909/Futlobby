import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import app from '../../src/app.js';
import User from '../../src/models/User.js';
import Partido from '../../src/models/Partido.js';

const BASE_URI = 'mongodb://127.0.0.1:27017/cata_test_partidos';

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

const partidoPayload = {
  título: 'Partido de prueba',
  fecha: '2026-12-20',
  hora: '18:00',
  modalidad: 'F7',
  precio: 10,
  maximoJugadores: 10,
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
  await Partido.deleteMany({});

  await request(app).post('/api/auth/register').send(usuarioPayload);

  const loginRes = await request(app)
    .post('/api/auth/login')
    .send({ email: usuarioPayload.email, password: usuarioPayload.password });

  cookie = loginRes.headers['set-cookie'][0];
});

describe('POST /api/partidos', () => {
  it('crea un partido válido con sesión y devuelve 201 con organizador asociado', async () => {
    const res = await request(app)
      .post('/api/partidos')
      .set('Cookie', cookie)
      .send(partidoPayload)
      .expect(201);

    expect(res.body.message).toBe('Partido creado correctamente');
    expect(res.body.partido.título).toBe(partidoPayload.título);
    expect(res.body.partido.modalidad).toBe(partidoPayload.modalidad);
    expect(res.body.partido.precio).toBe(partidoPayload.precio);
    expect(res.body.partido.maximoJugadores).toBe(partidoPayload.maximoJugadores);
    expect(res.body.partido.organizador).toBeDefined();

    const creado = await Partido.findOne({ título: partidoPayload.título });
    expect(creado).toBeTruthy();
    expect(creado.organizador.toString()).toBeDefined();
  });

  it('deniega el acceso sin sesión válida con 401', async () => {
    const res = await request(app)
      .post('/api/partidos')
      .send(partidoPayload)
      .expect(401);

    expect(res.body.error).toBeDefined();
  });

  it('rechaza campos obligatorios faltantes con 400', async () => {
    const res = await request(app)
      .post('/api/partidos')
      .set('Cookie', cookie)
      .send({})
      .expect(400);

    expect(res.body.error).toBeDefined();
  });

  it('rechaza fecha inválida con 400', async () => {
    const res = await request(app)
      .post('/api/partidos')
      .set('Cookie', cookie)
      .send({ ...partidoPayload, fecha: 'no-es-una-fecha' })
      .expect(400);

    expect(res.body.error).toBeDefined();
  });

  it('rechaza hora con formato inválido con 400', async () => {
    const res = await request(app)
      .post('/api/partidos')
      .set('Cookie', cookie)
      .send({ ...partidoPayload, hora: '25:00' })
      .expect(400);

    expect(res.body.error).toBeDefined();
  });

  it('rechaza modalidad inválida con 400', async () => {
    const res = await request(app)
      .post('/api/partidos')
      .set('Cookie', cookie)
      .send({ ...partidoPayload, modalidad: 'F9' })
      .expect(400);

    expect(res.body.error).toBeDefined();
  });

  it('rechaza precio menor o igual a 0 con 400', async () => {
    const res = await request(app)
      .post('/api/partidos')
      .set('Cookie', cookie)
      .send({ ...partidoPayload, precio: 0 })
      .expect(400);

    expect(res.body.error).toBeDefined();
  });

  it('rechaza máximo de jugadores menor o igual a 0 con 400', async () => {
    const res = await request(app)
      .post('/api/partidos')
      .set('Cookie', cookie)
      .send({ ...partidoPayload, maximoJugadores: 0 })
      .expect(400);

    expect(res.body.error).toBeDefined();
  });
});
