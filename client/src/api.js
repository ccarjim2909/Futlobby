const API_AUTH_URL = '/api/auth';
const API_PARTIDOS_URL = '/api/partidos';
const API_POLIDEPORTIVOS_URL = '/api/polideportivos';
const API_CSRF_URL = '/api/csrf-token';

let csrfToken = null;

async function obtenerTokenCsrf() {
  const response = await fetch(API_CSRF_URL, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error || 'No se pudo obtener el token CSRF');
  }

  const data = await response.json();
  csrfToken = data.token;
  return csrfToken;
}

async function fetchConCsrf(method, url, body = null) {
  if (!csrfToken) {
    await obtenerTokenCsrf();
  }

  const headers = {
    'Content-Type': 'application/json',
    'X-CSRF-Token': csrfToken,
  };

  const config = {
    method,
    headers,
    credentials: 'include',
  };

  if (body !== null) {
    config.body = JSON.stringify(body);
  }

  const response = await fetch(url, {
    ...config,
    headers: { ...headers, ...(body !== null ? { 'Content-Type': 'application/json' } : {}) },
  });

  return response;
}

async function parseResponse(response) {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    return {
      ok: false,
      status: response.status,
      error: data.error || 'Error en la petición',
    };
  }
  return {
    ok: true,
    status: response.status,
    data,
  };
}

export async function registerUser(userData) {
  const response = await fetchConCsrf('POST', `${API_AUTH_URL}/register`, userData);
  return parseResponse(response);
}

export async function loginUser(credentials) {
  const response = await fetchConCsrf('POST', `${API_AUTH_URL}/login`, credentials);
  return parseResponse(response);
}

export async function crearPartido(partidoData) {
  const response = await fetchConCsrf('POST', `${API_PARTIDOS_URL}`, partidoData);
  return parseResponse(response);
}

export async function obtenerPolideportivos() {
  const response = await fetch(`${API_POLIDEPORTIVOS_URL}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    return {
      ok: false,
      status: response.status,
      error: data.error || 'Error al obtener los polideportivos',
    };
  }

  return {
    ok: true,
    status: response.status,
    data,
  };
}

export async function registrarPolideportivo(polideportivoData) {
  const response = await fetchConCsrf('POST', `${API_POLIDEPORTIVOS_URL}`, polideportivoData);
  return parseResponse(response);
}

export async function logoutUser() {
  const response = await fetchConCsrf('POST', `${API_AUTH_URL}/logout`);
  return parseResponse(response);
}

export async function obtenerMisPartidos() {
  const response = await fetch(`${API_PARTIDOS_URL}`, {
    method: 'GET',
    credentials: 'include',
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    return {
      ok: false,
      status: response.status,
      error: data.error || 'Error al obtener los partidos',
    };
  }

  return {
    ok: true,
    status: response.status,
    data,
  };
}

export async function obtenerPartidosPublicos() {
  const response = await fetch(`${API_PARTIDOS_URL}/publicos`, {
    method: 'GET',
    credentials: 'include',
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    return {
      ok: false,
      status: response.status,
      error: data.error || 'Error al obtener los partidos públicos',
    };
  }

  return {
    ok: true,
    status: response.status,
    data,
  };
}

export async function obtenerPartido(partidoId) {
  const response = await fetch(`${API_PARTIDOS_URL}/${partidoId}`, {
    method: 'GET',
    credentials: 'include',
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    return {
      ok: false,
      status: response.status,
      error: data.error || 'Error al obtener el partido',
    };
  }

  return {
    ok: true,
    status: response.status,
    data,
  };
}

export { API_AUTH_URL, obtenerTokenCsrf };
