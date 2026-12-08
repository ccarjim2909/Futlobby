import jwt from 'jsonwebtoken';

const { JWT_SECRET = 'clave-secreta-de-desarrollo-cambiar-en-produccion' } = process.env;
const isProduction = process.env.NODE_ENV === 'production';

export function authenticate(req, res, next) {
  const token = req.cookies && req.cookies.token;
  if (!token) {
    const error = new Error('Sesión no iniciada o caducada');
    error.status = 401;
    return next(error);
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = {
      id: decoded.id,
      email: decoded.email,
      name: decoded.name,
    };
    return next();
  } catch (error) {
    const authError = new Error('Sesión no válida o caducada');
    authError.status = 401;
    return next(authError);
  }
}

export { isProduction };
