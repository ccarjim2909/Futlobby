import jwt from 'jsonwebtoken';
import { decryptToken } from '../utils/tokenCipher.js';

const { JWT_SECRET = 'clave-secreta-de-desarrollo-cambiar-en-produccion' } = process.env;

export function authenticate(req, res, next) {
  const token = req.cookies && req.cookies.token;
  if (!token) {
    const error = new Error('Sesión no iniciada o caducada');
    error.status = 401;
    return next(error);
  }

  let decryptedToken;
  try {
    decryptedToken = decryptToken(token);
  } catch {
    const error = new Error('Sesión no válida o caducada');
    error.status = 401;
    return next(error);
  }

  try {
    const decoded = jwt.verify(decryptedToken, JWT_SECRET);
    req.user = {
      id: decoded.id,
    };
    return next();
  } catch (error) {
    const authError = new Error('Sesión no válida o caducada');
    authError.status = 401;
    return next(authError);
  }
}
