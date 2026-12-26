import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  render,
  screen,
  fireEvent,
  waitFor,
} from '@testing-library/react';
import { Login } from './Login.jsx';

const originalFetch = globalThis.fetch;

beforeEach(() => {
  globalThis.fetch = originalFetch;
  vi.restoreAllMocks();
});

afterEach(() => {
  globalThis.fetch = originalFetch;
});

const SUCCESS_RESPONSE = {
  ok: true,
  status: 200,
  json: async () => ({ message: 'Sesión iniciada correctamente' }),
};

const INVALID_CREDENTIALS_RESPONSE = {
  ok: false,
  status: 401,
  json: async () => ({ error: 'Credenciales incorrectas' }),
};

const CSRF_TOKEN_RESPONSE = {
  ok: true,
  status: 200,
  json: async () => ({ token: 'csrf-token-test' }),
};

const fillValidForm = () => {
  fireEvent.change(screen.getByLabelText(/correo electrónico/i), {
    target: { value: 'juan@example.com' },
  });
  fireEvent.change(screen.getByLabelText(/contraseña/i), {
    target: { value: 'Aa1!bbbb' },
  });
};

describe('Login', () => {
  it('renderiza el formulario de inicio de sesión con sus campos y botón', () => {
    render(<Login />);
    expect(screen.getByLabelText(/correo electrónico/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/contraseña/i)).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /iniciar sesión/i })
    ).toBeInTheDocument();
  });

  it('muestra errores de validación cuando los campos están vacíos y no llama al backend', async () => {
    const fetchMock = vi.fn();
    globalThis.fetch = fetchMock;

    render(<Login />);
    fireEvent.click(screen.getByRole('button', { name: /iniciar sesión/i }));

    expect(fetchMock).not.toHaveBeenCalled();
    expect(screen.getByText(/el correo electrónico es obligatorio/i)).toBeInTheDocument();
    expect(screen.getByText(/la contraseña es obligatoria/i)).toBeInTheDocument();
  });

  it('muestra error de email inválido y no llama al backend', async () => {
    const fetchMock = vi.fn();
    globalThis.fetch = fetchMock;

    render(<Login />);
    fireEvent.change(screen.getByLabelText(/correo electrónico/i), {
      target: { value: 'no-es-un-email' },
    });
    fireEvent.change(screen.getByLabelText(/contraseña/i), {
      target: { value: 'Aa1!bbbb' },
    });
    fireEvent.click(screen.getByRole('button', { name: /iniciar sesión/i }));

    expect(fetchMock).not.toHaveBeenCalled();
    expect(
      screen.getByText(/el correo electrónico no es válido/i)
    ).toBeInTheDocument();
  });

  it('llama al onSuccess y limpia el formulario cuando el backend responde 200', async () => {
    const onSuccess = vi.fn();
    globalThis.fetch = vi.fn(async (url) => {
      if (url === '/api/csrf-token') {
        return CSRF_TOKEN_RESPONSE;
      }
      if (url === '/api/auth/login') {
        return SUCCESS_RESPONSE;
      }
      return { ok: false, status: 404, json: async () => ({ error: 'Not found' }) };
    });

    render(<Login onSuccess={onSuccess} />);
    fillValidForm();
    fireEvent.click(screen.getByRole('button', { name: /iniciar sesión/i }));

    await waitFor(() => expect(onSuccess).toHaveBeenCalled());
    expect(screen.getByLabelText(/correo electrónico/i)).toHaveValue('');
    expect(screen.getByLabelText(/contraseña/i)).toHaveValue('');
  });

  it('muestra el mensaje del backend cuando las credenciales son incorrectas (401)', async () => {
    globalThis.fetch = vi.fn(async (url) => {
      if (url === '/api/csrf-token') {
        return CSRF_TOKEN_RESPONSE;
      }
      if (url === '/api/auth/login') {
        return INVALID_CREDENTIALS_RESPONSE;
      }
      return { ok: false, status: 404, json: async () => ({ error: 'Not found' }) };
    });

    render(<Login />);
    fillValidForm();
    fireEvent.click(screen.getByRole('button', { name: /iniciar sesión/i }));

    await screen.findByText(/credenciales incorrectas/i);
  });

  it('muestra mensaje genérico cuando falla la red', async () => {
    globalThis.fetch = vi.fn(() =>
      Promise.reject(new TypeError('Failed to fetch'))
    );

    render(<Login />);
    fillValidForm();
    fireEvent.click(screen.getByRole('button', { name: /iniciar sesión/i }));

    await screen.findByText(/no se ha podido conectar con el servidor/i);
  });
});
