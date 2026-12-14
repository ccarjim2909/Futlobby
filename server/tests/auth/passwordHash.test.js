import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from '../../src/models/User.js';

const BASE_URI = 'mongodb://127.0.0.1:27017/cata_test_password_hash';

const usuarioPayload = {
  name: 'Usuario Hash',
  username: 'usuariohash',
  email: 'hash@test.com',
  password: 'Aa1!bbbb',
  ciudad: 'Cádiz',
  nivel: 'Principiante',
  disponibilidadPortero: 'no',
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

describe('Cifrado de contraseñas', () => {
  it('almacena la contraseña cifrada con bcrypt, nunca en texto plano', async () => {
    await User.create(usuarioPayload);

    const usuario = await User.findOne({ email: usuarioPayload.email }).select(
      '+password',
    );

    expect(usuario).toBeTruthy();
    expect(usuario.password).toBeDefined();
    expect(usuario.password).not.toBe(usuarioPayload.password);
    expect(usuario.password.startsWith('$2')).toBe(true);

    const coincide = await bcrypt.compare(
      usuarioPayload.password,
      usuario.password,
    );
    expect(coincide).toBe(true);
  });

  it('no vuelve a cifrar la contraseña al guardar sin modificarla', async () => {
    await User.create(usuarioPayload);

    const usuarioAntes = await User.findOne({
      email: usuarioPayload.email,
    }).select('+password');
    const hashAntes = usuarioAntes.password;

    usuarioAntes.ciudad = 'Sevilla';
    await usuarioAntes.save();

    const usuarioDespues = await User.findOne({
      email: usuarioPayload.email,
    }).select('+password');
    expect(usuarioDespues.password).toBe(hashAntes);

    const coincide = await bcrypt.compare(
      usuarioPayload.password,
      usuarioDespues.password,
    );
    expect(coincide).toBe(true);
  });
});
