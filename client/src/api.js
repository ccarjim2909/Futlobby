const API_AUTH_URL = '/api/auth';
const API_PARTIDOS_URL = '/api/partidos';
const API_POLIDEPORTIVOS_URL = '/api/polideportivos';

export async function registerUser(userData) {
  const response = await fetch(`${API_AUTH_URL}/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(userData),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    return {
      ok: false,
      status: response.status,
      error: data.error || 'Error al registrar el usuario',
    };
  }

  return {
    ok: true,
    status: response.status,
    data,
  };
}

export async function loginUser(credentials) {
  const response = await fetch(`${API_AUTH_URL}/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(credentials),
    credentials: 'include',
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    return {
      ok: false,
      status: response.status,
      error: data.error || 'Error al iniciar sesión',
    };
  }

  return {
    ok: true,
    status: response.status,
    data,
  };
}

export async function crearPartido(partidoData) {
  const response = await fetch(`${API_PARTIDOS_URL}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify(partidoData),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    return {
      ok: false,
      status: response.status,
      error: data.error || 'Error al crear el partido',
    };
  }

  return {
    ok: true,
    status: response.status,
    data,
  };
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
  const response = await fetch(`${API_POLIDEPORTIVOS_URL}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify(polideportivoData),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    return {
      ok: false,
      status: response.status,
      error: data.error || 'Error al registrar el polideportivo',
    };
  }

  return {
    ok: true,
    status: response.status,
    data,
  };
}

export async function logoutUser() {
  const response = await fetch(`${API_AUTH_URL}/logout`, {
    method: 'POST',
    credentials: 'include',
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    return {
      ok: false,
      status: response.status,
      error: data.error || 'Error al cerrar sesión',
    };
  }

  return {
    ok: true,
    status: response.status,
    data,
  };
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

export { API_AUTH_URL };
