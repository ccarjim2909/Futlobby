import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import app from '../../src/app.js';
import User from '../../src/models/User.js';
import Partido from '../../src/models/Partido.js';
import Polideportivo from '../../src/models/Polideportivo.js';
import { csrfRequest } from '../helpers/csrf.js';

const BASE_URI = 'mongodb://127.0.0.1:27017/cata_test_obtener_partido';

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
let partidoId;

beforeAll(async () => {
  await mongoose.connect(BASE_URI);
});

afterAll(async () => {
  await mongoose.disconnect();
});

beforeEach(async () => {
  await User.deleteMany({});
  await Partido.deleteMany({});
  await Polideportivo.deleteMany({});

  await csrfRequest(app, 'post', '/api/auth/register', usuarioPayload);

  const usuario = await User.findOne({ email: usuarioPayload.email });

  const polideportivo = await Polideportivo.create({
    nombre: 'polideportivo prueba',
    direccion: 'Calle Mayor, 1',
    ciudad: 'Cádiz',
    disponible: true,
  });

  const partido = await Partido.create({
    título: 'Partido de prueba',
    fecha: new Date('2026-12-20'),
    hora: '18:00',
    modalidad: 'F7',
    precio: 10,
    maximoJugadores: 10,
    organizador: usuario._id,
    polideportivo: polideportivo._id,
  });
  partidoId = partido._id;

  const loginRes = await csrfRequest(app, 'post', '/api/auth/login', {
    email: usuarioPayload.email,
    password: usuarioPayload.password,
  });

  cookie = loginRes.headers['set-cookie'][0];
});

describe('GET /api/partidos/:id', () => {
  it('devuelve un partido con el polideportivo poblado y sus datos básicos', async () => {
    const res = await request(app)
      .get(`/api/partidos/${partidoId}`)
      .set('Cookie', cookie)
      .expect(200);

    expect(res.body.message).toBe('Partido encontrado');
    expect(res.body.partido.id).toBeDefined();
    expect(res.body.partido.título).toBe('Partido de prueba');
    expect(res.body.partido.polideportivo).toBeDefined();
    expect(res.body.partido.polideportivo.nombre).toBe('polideportivo prueba');
    expect(res.body.partido.polideportivo.direccion).toBe('Calle Mayor, 1');
    expect(res.body.partido.polideportivo.ciudad).toBe('Cádiz');
    expect(res.body.partido.estado).toBe('abierta');
    expect(res.body.partido.plazasOcupadas).toBe(0);
  });

  it('devuelve 404 cuando el partido no existe', async () => {
    const idInexistente = new mongoose.Types.ObjectId();
    const res = await request(app)
      .get(`/api/partidos/${idInexistente}`)
      .set('Cookie', cookie)
      .expect(404);

    expect(res.body.error).toBeDefined();
  });

  it('devuelve 400 cuando el id no es un ObjectId válido', async () => {
    const res = await request(app)
      .get('/api/partidos/no-es-un-id-valido')
      .set('Cookie', cookie)
      .expect(400);

    expect(res.body.error).toBeDefined();
  });

  it('devuelve 401 sin sesión válida', async () => {
    const res = await request(app)
      .get(`/api/partidos/${partidoId}`)
      .expect(401);

    expect(res.body.error).toBeDefined();
  });
});
