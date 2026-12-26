import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

const originalFetch = globalThis.fetch;

beforeEach(() => {
  globalThis.fetch = originalFetch;
  vi.restoreAllMocks();
  // Resetear el módulo para que el token CSRF en memoria se reinicie entre pruebas
  vi.resetModules();
});

afterEach(() => {
  globalThis.fetch = originalFetch;
});

const csrfTokenResponse = {
  ok: true,
  status: 200,
  json: async () => ({ token: 'csrf-token-test-123' }),
};

const registroExitoso = {
  ok: true,
  status: 201,
  json: async () => ({ message: 'Usuario registrado correctamente' }),
};

const errorCsrf = {
  ok: false,
  status: 403,
  json: async () => ({ error: 'Token CSRF no válido o ausente' }),
};

describe('api.js - envío de token CSRF', () => {
  it('obtiene el token CSRF de GET /api/csrf-token antes de una petición mutante', async () => {
    const fetchMock = vi.fn()
      .mockReturnValueOnce(Promise.resolve(csrfTokenResponse))
      .mockReturnValueOnce(Promise.resolve(registroExitoso));

    globalThis.fetch = fetchMock;

    const { registerUser } = await import('./api.js');
    const result = await registerUser({
      name: 'Usuario Test',
      username: 'usuariotest',
      email: 'usuario@test.com',
      password: 'Aa1!bbbb',
      ciudad: 'Cádiz',
      nivel: 'Principiante',
      disponibilidadPortero: 'no',
      acceptedTerms: true,
    });

    expect(result.ok).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(2);

    // Primera llamada: obtener token CSRF
    expect(fetchMock.mock.calls[0][0]).toBe('/api/csrf-token');
    expect(fetchMock.mock.calls[0][1].credentials).toBe('include');

    // Segunda llamada: registro con el token CSRF
    const [registroUrl, registroConfig] = fetchMock.mock.calls[1];
    expect(registroUrl).toBe('/api/auth/register');
    expect(registroConfig.headers['X-CSRF-Token']).toBe('csrf-token-test-123');
    expect(registroConfig.credentials).toBe('include');
    expect(registroConfig.method).toBe('POST');
  });

  it('reutiliza el token CSRF obtenido previamente en peticiones mutantes posteriores', async () => {
    const fetchMock = vi.fn()
      .mockReturnValueOnce(Promise.resolve(csrfTokenResponse))
      .mockReturnValueOnce(Promise.resolve(registroExitoso))
      .mockReturnValueOnce(Promise.resolve(registroExitoso));

    globalThis.fetch = fetchMock;

    const { registerUser, loginUser } = await import('./api.js');

    await registerUser({
      name: 'Usuario Test',
      username: 'usuariotest',
      email: 'usuario@test.com',
      password: 'Aa1!bbbb',
      ciudad: 'Cádiz',
      nivel: 'Principiante',
      disponibilidadPortero: 'no',
      acceptedTerms: true,
    });

    await loginUser({ email: 'usuario@test.com', password: 'Aa1!bbbb' });

    // Solo la primera llamada obtiene el token; las siguientes lo reutilizan
    expect(fetchMock).toHaveBeenCalledTimes(3);

    const [loginUrl, loginConfig] = fetchMock.mock.calls[2];
    expect(loginUrl).toBe('/api/auth/login');
    expect(loginConfig.headers['X-CSRF-Token']).toBe('csrf-token-test-123');
  });

  it('lanza error si no se puede obtener el token CSRF', async () => {
    globalThis.fetch = vi.fn(() => Promise.resolve(errorCsrf));

    const { registerUser } = await import('./api.js');

    await expect(
      registerUser({
        name: 'Usuario Test',
        username: 'usuariotest',
        email: 'usuario@test.com',
        password: 'Aa1!bbbb',
        ciudad: 'Cádiz',
        nivel: 'Principiante',
        disponibilidadPortero: 'no',
        acceptedTerms: true,
      })
    ).rejects.toThrow(/token csrf/i);
  });

  it('devuelve error del servidor cuando el registro falla con token CSRF válido', async () => {
    const fetchMock = vi.fn()
      .mockReturnValueOnce(Promise.resolve(csrfTokenResponse))
      .mockReturnValueOnce(Promise.resolve(errorCsrf));

    globalThis.fetch = fetchMock;

    const { registerUser } = await import('./api.js');

    const result = await registerUser({
      name: 'Usuario Test',
      username: 'usuariotest',
      email: 'usuario@test.com',
      password: 'Aa1!bbbb',
      ciudad: 'Cádiz',
      nivel: 'Principiante',
      disponibilidadPortero: 'no',
      acceptedTerms: true,
    });

    expect(result.ok).toBe(false);
    expect(result.status).toBe(403);
    expect(result.error).toBe('Token CSRF no válido o ausente');
  });
});
