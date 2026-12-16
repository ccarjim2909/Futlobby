import request from 'supertest';

/**
 * Obtiene el token CSRF de GET /api/csrf-token.
 *
 * Esta ruta establece las cookies `sid` (vía asegurarSid) y `csrf`
 * (vía generateCsrfToken) y devuelve el token en el cuerpo.
 * Devolvemos el token y las cookies para poder reenviarlas en la
 * petición mutante que se quiera proteger.
 */
export async function obtenerTokenCsrf(app) {
  const res = await request(app).get('/api/csrf-token');
  return {
    token: res.body.token,
    cookies: res.headers['set-cookie'] || [],
  };
}

/**
 * Construye las cabeceras Cookie + X-CSRF-Token a partir del token y
 * las cookies obtenidas de /api/csrf-token, más cookies extra (por
 * ejemplo, la cookie de sesión JWT `token` tras un login).
 */
export function cabecerasCsrf(token, cookies = [], cookieExtra = []) {
  const todas = [...cookies, ...cookieExtra];
  return {
    Cookie: todas.map((c) => c.split(';')[0]).join('; '),
    'X-CSRF-Token': token,
  };
}

/**
 * Ejecuta una petición mutante (POST/PUT/PATCH/DELETE) obteniendo primero
 * el token CSRF y enviando las cookies correspondientes. Mantiene la
 * protección CSRF real: sin token ni cookies, el servidor responde 403.
 *
 * Devuelve la respuesta HTTP (objeto de supertest resuelto) para poder
 * leer res.status, res.body, res.headers, etc.
 */
export async function csrfRequest(app, method, path, body, cookieExtra = []) {
  const { token, cookies } = await obtenerTokenCsrf(app);
  const req = request(app)[method](path);
  if (body) req.send(body);
  return await req.set(cabecerasCsrf(token, cookies, cookieExtra));
}
