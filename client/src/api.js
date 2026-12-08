const API_AUTH_URL = '/api/auth';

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

export { API_AUTH_URL };
