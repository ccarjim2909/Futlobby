import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import mongoose from 'mongoose';
import app from '../../src/app.js';
import User from '../../src/models/User.js';
import Partido from '../../src/models/Partido.js';
import Polideportivo from '../../src/models/Polideportivo.js';
import { csrfRequest } from '../helpers/csrf.js';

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

let polideportivoId;
let polideportivoNoDisponibleId;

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
  await Polideportivo.deleteMany({});

  const polideportivo = await Polideportivo.create({
    nombre: 'polideportivo disponible',
    direccion: 'Calle Mayor, 1',
    ciudad: 'Cádiz',
    disponible: true,
  });
  polideportivoId = polideportivo._id;

  const noDisponible = await Polideportivo.create({
    nombre: 'polideportivo no disponible',
    direccion: 'Calle Secundaria, 2',
    ciudad: 'Sevilla',
    disponible: false,
  });
  polideportivoNoDisponibleId = noDisponible._id;

  partidoPayload.polideportivo = polideportivoId;

  await csrfRequest(app, 'post', '/api/auth/register', usuarioPayload);

  const loginRes = await csrfRequest(app, 'post', '/api/auth/login', {
    email: usuarioPayload.email,
    password: usuarioPayload.password,
  });

  cookie = loginRes.headers['set-cookie'][0];
});

describe('POST /api/partidos', () => {
  it('crea un partido válido con sesión y devuelve 201 con organizador asociado', async () => {
    const res = await csrfRequest(app, 'post', '/api/partidos', partidoPayload, [
      cookie,
    ]);
    expect(res.status).toBe(201);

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
    const res = await csrfRequest(app, 'post', '/api/partidos', partidoPayload);
    expect(res.status).toBe(401);

    expect(res.body.error).toBeDefined();
  });

  it('rechaza campos obligatorios faltantes con 400', async () => {
    const res = await csrfRequest(app, 'post', '/api/partidos', {}, [cookie]);
    expect(res.status).toBe(400);

    expect(res.body.error).toBeDefined();
  });

  it('rechaza fecha inválida con 400', async () => {
    const res = await csrfRequest(
      app,
      'post',
      '/api/partidos',
      { ...partidoPayload, fecha: 'no-es-una-fecha' },
      [cookie],
    );
    expect(res.status).toBe(400);

    expect(res.body.error).toBeDefined();
  });

  it('rechaza hora con formato inválido con 400', async () => {
    const res = await csrfRequest(
      app,
      'post',
      '/api/partidos',
      { ...partidoPayload, hora: '25:00' },
      [cookie],
    );
    expect(res.status).toBe(400);

    expect(res.body.error).toBeDefined();
  });

  it('rechaza modalidad inválida con 400', async () => {
    const res = await csrfRequest(
      app,
      'post',
      '/api/partidos',
      { ...partidoPayload, modalidad: 'F9' },
      [cookie],
    );
    expect(res.status).toBe(400);

    expect(res.body.error).toBeDefined();
  });

  it('rechaza precio menor o igual a 0 con 400', async () => {
    const res = await csrfRequest(
      app,
      'post',
      '/api/partidos',
      { ...partidoPayload, precio: 0 },
      [cookie],
    );
    expect(res.status).toBe(400);

    expect(res.body.error).toBeDefined();
  });

  it('rechaza máximo de jugadores menor o igual a 0 con 400', async () => {
    const res = await csrfRequest(
      app,
      'post',
      '/api/partidos',
      { ...partidoPayload, maximoJugadores: 0 },
      [cookie],
    );
    expect(res.status).toBe(400);

    expect(res.body.error).toBeDefined();
  });

  it('crea un partido con polideportivo y devuelve sus datos básicos poblados', async () => {
    const res = await csrfRequest(app, 'post', '/api/partidos', partidoPayload, [
      cookie,
    ]);
    expect(res.status).toBe(201);

    expect(res.body.partido.polideportivo).toBeDefined();
    expect(res.body.partido.polideportivo.nombre).toBe('polideportivo disponible');
    expect(res.body.partido.polideportivo.direccion).toBe('Calle Mayor, 1');
    expect(res.body.partido.polideportivo.ciudad).toBe('Cádiz');

    const creado = await Partido.findById(res.body.partido.id).populate(
      'polideportivo',
    );
    expect(creado.polideportivo._id.toString()).toBe(polideportivoId.toString());
  });

  it('rechaza partido con polideportivo inexistente con 400', async () => {
    const idInexistente = new mongoose.Types.ObjectId();
    const res = await csrfRequest(
      app,
      'post',
      '/api/partidos',
      { ...partidoPayload, polideportivo: idInexistente },
      [cookie],
    );
    expect(res.status).toBe(400);

    expect(res.body.error).toBeDefined();
  });

  it('rechaza partido con polideportivo no disponible con 400', async () => {
    const res = await csrfRequest(
      app,
      'post',
      '/api/partidos',
      { ...partidoPayload, polideportivo: polideportivoNoDisponibleId },
      [cookie],
    );
    expect(res.status).toBe(400);

    expect(res.body.error).toBeDefined();
  });

  it('rechaza partido con polideportivo que no es un ObjectId válido con 400', async () => {
    const res = await csrfRequest(
      app,
      'post',
      '/api/partidos',
      { ...partidoPayload, polideportivo: 'no-es-un-id-valido' },
      [cookie],
    );
    expect(res.status).toBe(400);

    expect(res.body.error).toBeDefined();
  });
});
