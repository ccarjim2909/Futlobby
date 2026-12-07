const passwordRegex =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]).{8,}$/;

export function validateRegister(req, res, next) {
  const { name, username, email, password } = req.body;

  if (!name || !username || !email || !password) {
    const error = new Error('Faltan campos obligatorios: name, username, email, password');
    error.status = 400;
    return next(error);
  }

  if (typeof name !== 'string' || name.trim().length === 0) {
    const error = new Error('El nombre es obligatorio');
    error.status = 400;
    return next(error);
  }

  if (typeof username !== 'string' || username.trim().length === 0) {
    const error = new Error('El nombre de usuario es obligatorio');
    error.status = 400;
    return next(error);
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    const error = new Error('El correo electrónico no es válido');
    error.status = 400;
    return next(error);
  }

  if (!passwordRegex.test(password)) {
    const error = new Error(
      'La contraseña debe tener al menos 8 caracteres, una mayúscula, una minúscula, un número y un carácter especial',
    );
    error.status = 400;
    return next(error);
  }

  next();
}
