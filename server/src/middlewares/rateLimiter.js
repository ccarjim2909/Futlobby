const windowMs = 15 * 60 * 1000; // 15 minutos
const maxRequests = 10; // máximo 10 peticiones por ventana

const registros = new Map();

export function rateLimiter(req, res, next) {
  const ip = req.ip || req.connection.remoteAddress || 'desconocido';
  const ahora = Date.now();

  let registro = registros.get(ip);
  if (!registro) {
    registro = { inicio: ahora, contador: 0 };
    registros.set(ip, registro);
  }

  if (ahora - registro.inicio > windowMs) {
    registro.inicio = ahora;
    registro.contador = 0;
  }

  registro.contador += 1;

  if (registro.contador > maxRequests) {
    const error = new Error('Demasiadas peticiones, inténtalo más tarde');
    error.status = 429;
    return next(error);
  }

  next();
}
