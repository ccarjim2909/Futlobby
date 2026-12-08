export function validateLogin(req, res, next) {
  const { email, password } = req.body;

  if (!email || String(email).trim().length === 0) {
    const error = new Error('El correo electrónico es obligatorio');
    error.status = 400;
    return next(error);
  }

  if (!password || String(password).trim().length === 0) {
    const error = new Error('La contraseña es obligatoria');
    error.status = 400;
    return next(error);
  }

  next();
}
