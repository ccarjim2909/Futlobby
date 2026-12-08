import User from '../models/User.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { encryptToken } from '../utils/tokenCipher.js';

const { JWT_SECRET = 'clave-secreta-de-desarrollo-cambiar-en-produccion' } = process.env;
const { JWT_EXPIRES_IN = '1d' } = process.env;

const CAMPOS_PERMITIDOS = [
  'name',
  'username',
  'email',
  'password',
  'ciudad',
  'nivel',
  'disponibilidadPortero',
];

export async function register(req, res, next) {
  const { email, username } = req.body;

  const existingEmail = await User.findOne({
    email: String(email).toLowerCase(),
  });
  if (existingEmail) {
    const error = new Error('El correo electrónico ya está registrado');
    error.status = 409;
    return next(error);
  }

  const existingUsername = await User.findOne({
    username: String(username).toLowerCase(),
  });
  if (existingUsername) {
    const error = new Error('El nombre de usuario ya está registrado');
    error.status = 409;
    return next(error);
  }

  const datosUsuario = {};
  for (const campo of CAMPOS_PERMITIDOS) {
    if (req.body[campo] !== undefined) {
      datosUsuario[campo] = req.body[campo];
    }
  }

  const user = new User(datosUsuario);
  try {
    await user.save();
  } catch (error) {
    if (error.code === 11000) {
      const conflict = new Error(
        'El correo electrónico o el nombre de usuario ya están registrados',
      );
      conflict.status = 409;
      return next(conflict);
    }
    if (error.name === 'ValidationError') {
      error.status = 400;
      return next(error);
    }
    return next(error);
  }

  res.location(`/api/users/${user._id}`);
  return res.status(201).json({ message: 'Usuario registrado correctamente' });
}

export async function login(req, res, next) {
  const { email, password } = req.body;

  const user = await User.findOne({ email: String(email).toLowerCase() }).select(
    '+password',
  );
  if (!user) {
    const error = new Error('Credenciales incorrectas');
    error.status = 401;
    return next(error);
  }

  const esValida = await bcrypt.compare(password, user.password);
  if (!esValida) {
    const error = new Error('Credenciales incorrectas');
    error.status = 401;
    return next(error);
  }

  const token = jwt.sign({ id: user._id }, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
  });
  const encryptedToken = encryptToken(token);
  res.cookie('token', encryptedToken, {
    httpOnly: true,
    sameSite: 'strict',
    secure: true,
    maxAge: 24 * 60 * 60 * 1000,
  });

  return res.status(200).json({ message: 'Sesión iniciada correctamente' });
}

export function logout(_req, res) {
  res.clearCookie('token', {
    httpOnly: true,
    sameSite: 'strict',
    secure: true,
  });
  return res.status(200).json({ message: 'Sesión cerrada correctamente' });
}

export async function me(req, res, next) {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      const error = new Error('Usuario no encontrado');
      error.status = 404;
      return next(error);
    }
    return res.status(200).json({ user });
  } catch (error) {
    return next(error);
  }
}
