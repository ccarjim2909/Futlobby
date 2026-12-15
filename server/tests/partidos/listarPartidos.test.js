import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import app from '../../src/app.js';
import User from '../../src/models/User.js';
import Partido from '../../src/models/Partido.js';
import Polideportivo from '../../src/models/Polideportivo.js';
import { csrfRequest } from '../helpers/csrf.js';

const BASE_URI = 'mongodb://127.0.0.1:27017/cata_test_listar_partidos';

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
let usuarioId;

beforeAll(async () => {
  await mongoose.connect(BASE_URI);
});

afterAll(async () => {
  await mongoose.disconnect();
});

beforeEach(async () => {
  await User.deleteMany({});
  await Partido.deleteMany({});

  await csrfRequest(app, 'post', '/api/auth/register', usuarioPayload);

  const loginRes = await csrfRequest(app, 'post', '/api/auth/login', {
    email: usuarioPayload.email,
    password: usuarioPayload.password,
  });

  cookie = loginRes.headers['set-cookie'][0];

  const usuarioCreado = await User.findOne({ email: usuarioPayload.email });
  usuarioId = usuarioCreado._id;

  const polideportivo = await Polideportivo.create({
    nombre: `polideportivo listar ${usuarioId}`,
    direccion: 'Calle 1',
    ciudad: 'Cádiz',
    disponible: true,
  });

  await Partido.create({
    ...partidoPayload,
    organizador: usuarioId,
    polideportivo: polideportivo._id,
  });

  await Partido.create({
    ...partidoPayload,
    título: 'Partido del otro organizador',
    organizador: new mongoose.Types.ObjectId(),
    polideportivo: polideportivo._id,
  });
});

describe('GET /api/partidos', () => {
  it('devuelve 200 y solo los partidos del usuario autenticado', async () => {
    const res = await request(app)
      .get('/api/partidos')
      .set('Cookie', cookie)
      .expect(200);

    expect(res.body.partidos).toBeDefined();
    expect(Array.isArray(res.body.partidos)).toBe(true);
    expect(res.body.partidos.length).toBe(1);
    expect(res.body.partidos[0].título).toBe(partidoPayload.título);
    expect(res.body.partidos[0].modalidad).toBe(partidoPayload.modalidad);
    expect(res.body.partidos[0].maximoJugadores).toBe(partidoPayload.maximoJugadores);
    expect(res.body.partidos[0].precio).toBe(partidoPayload.precio);
    expect(res.body.partidos[0].organizador).toBeDefined();
  });

  it('devuelve 401 sin sesión válida', async () => {
    const res = await request(app).get('/api/partidos');
    expect(res.status).toBe(401);
    expect(res.body.error).toBeDefined();
  });

  it('no devuelve partidos de otro organizador', async () => {
    const res = await request(app)
      .get('/api/partidos')
      .set('Cookie', cookie)
      .expect(200);

    const titulos = res.body.partidos.map((p) => p.título);
    expect(titulos).not.toContain('Partido del otro organizador');
  });
});
