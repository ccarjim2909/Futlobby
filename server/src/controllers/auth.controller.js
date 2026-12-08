import User from '../models/User.js';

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
