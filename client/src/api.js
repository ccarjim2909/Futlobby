const API_BASE_URL = '/api/auth/register';

export async function registerUser(userData) {
  const response = await fetch(API_BASE_URL, {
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

export { API_BASE_URL };
