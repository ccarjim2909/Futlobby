import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  render,
  screen,
  fireEvent,
  waitFor,
} from '@testing-library/react';
import { Register } from './Register.jsx';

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
  status: 201,
  json: async () => ({ message: 'Usuario registrado correctamente' }),
};

const DUPLICATE_RESPONSE = {
  ok: false,
  status: 409,
  json: async () => ({ error: 'El correo electrónico ya está registrado' }),
};

const CSRF_TOKEN_RESPONSE = {
  ok: true,
  status: 200,
  json: async () => ({ token: 'csrf-token-test' }),
};

const fillValidForm = () => {
  fireEvent.change(screen.getByLabelText(/nombre completo/i), {
    target: { value: 'Juan Pérez' },
  });
  fireEvent.change(screen.getByLabelText(/nombre de usuario/i), {
    target: { value: 'juanperez' },
  });
  fireEvent.change(screen.getByLabelText(/correo electrónico/i), {
    target: { value: 'juan@example.com' },
  });
  fireEvent.change(screen.getByLabelText(/contraseña/i), {
    target: { value: 'Aa1!bbbb' },
  });
  fireEvent.change(screen.getByLabelText(/ciudad/i), {
    target: { value: 'Cádiz' },
  });
  fireEvent.change(screen.getByLabelText(/nivel de juego/i), {
    target: { value: 'Principiante' },
  });
  fireEvent.change(screen.getByLabelText(/disponibilidad como portero/i), {
    target: { value: 'no' },
  });
  fireEvent.click(screen.getByLabelText(/acepto la política de privacidad/i));
};

describe('Register', () => {
  it('renderiza el formulario de registro con sus campos y botón', () => {
    render(<Register />);
    expect(screen.getByLabelText(/nombre completo/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/nombre de usuario/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/correo electrónico/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/contraseña/i)).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /registrarse/i })
    ).toBeInTheDocument();
  });

  it('muestra errores de validación cuando los campos están vacíos y no llama al backend', async () => {
    const fetchMock = vi.fn();
    globalThis.fetch = fetchMock;

    render(<Register />);
    fireEvent.click(screen.getByRole('button', { name: /registrarse/i }));

    expect(fetchMock).not.toHaveBeenCalled();
    expect(screen.getByText(/el nombre es obligatorio/i)).toBeInTheDocument();
    expect(
      screen.getByText(/el nombre de usuario es obligatorio/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/el correo electrónico es obligatorio/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/la contraseña es obligatoria/i)
    ).toBeInTheDocument();
  });

  it('muestra error de email inválido y no llama al backend', async () => {
    const fetchMock = vi.fn();
    globalThis.fetch = fetchMock;

    render(<Register />);
    fireEvent.change(screen.getByLabelText(/nombre completo/i), {
      target: { value: 'Juan Pérez' },
    });
    fireEvent.change(screen.getByLabelText(/nombre de usuario/i), {
      target: { value: 'juanperez' },
    });
    fireEvent.change(screen.getByLabelText(/correo electrónico/i), {
      target: { value: 'no-es-un-email' },
    });
    fireEvent.change(screen.getByLabelText(/contraseña/i), {
      target: { value: 'Aa1!bbbb' },
    });
    fireEvent.click(screen.getByRole('button', { name: /registrarse/i }));

    expect(fetchMock).not.toHaveBeenCalled();
    expect(
      screen.getByText(/el correo electrónico no es válido/i)
    ).toBeInTheDocument();
  });

  it('muestra error de contraseña débil y no llama al backend', async () => {
    const fetchMock = vi.fn();
    globalThis.fetch = fetchMock;

    render(<Register />);
    fireEvent.change(screen.getByLabelText(/nombre completo/i), {
      target: { value: 'Juan Pérez' },
    });
    fireEvent.change(screen.getByLabelText(/nombre de usuario/i), {
      target: { value: 'juanperez' },
    });
    fireEvent.change(screen.getByLabelText(/correo electrónico/i), {
      target: { value: 'juan@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/contraseña/i), {
      target: { value: 'debil' },
    });
    fireEvent.click(screen.getByRole('button', { name: /registrarse/i }));

    expect(fetchMock).not.toHaveBeenCalled();
    expect(
      screen.getByText(/la contraseña debe tener al menos 8 caracteres/i)
    ).toBeInTheDocument();
  });

  it('deshabilita el botón mientras el envío está en curso y lo habilita al terminar', async () => {
    const fetchMock = vi.fn(async (url) => {
      if (url === '/api/csrf-token') {
        return CSRF_TOKEN_RESPONSE;
      }
      if (url === '/api/auth/register') {
        return SUCCESS_RESPONSE;
      }
      return { ok: false, status: 404, json: async () => ({ error: 'Not found' }) };
    });
    globalThis.fetch = fetchMock;

    render(<Register />);
    fillValidForm();

    const button = screen.getByRole('button', { name: /registrarse/i });
    fireEvent.click(button);
    expect(button).toBeDisabled();

    await waitFor(() =>
      expect(screen.getByText(/registro completado/i)).toBeInTheDocument()
    );
  });

  it('muestra confirmación de éxito cuando el backend responde 201', async () => {
    globalThis.fetch = vi.fn(async (url) => {
      if (url === '/api/csrf-token') {
        return CSRF_TOKEN_RESPONSE;
      }
      if (url === '/api/auth/register') {
        return SUCCESS_RESPONSE;
      }
      return { ok: false, status: 404, json: async () => ({ error: 'Not found' }) };
    });

    render(<Register />);
    fillValidForm();
    fireEvent.click(screen.getByRole('button', { name: /registrarse/i }));

    await screen.findByText(/registro completado/i);
    expect(screen.getByText(/te has registrado correctamente/i)).toBeInTheDocument();
  });

  it('muestra el mensaje del backend cuando el email está duplicado (409)', async () => {
    globalThis.fetch = vi.fn(async (url) => {
      if (url === '/api/csrf-token') {
        return CSRF_TOKEN_RESPONSE;
      }
      if (url === '/api/auth/register') {
        return DUPLICATE_RESPONSE;
      }
      return { ok: false, status: 404, json: async () => ({ error: 'Not found' }) };
    });

    render(<Register />);
    fillValidForm();
    fireEvent.click(screen.getByRole('button', { name: /registrarse/i }));

    await screen.findByText(
      /el correo electrónico ya está registrado/i
    );
  });

  it('muestra mensaje genérico cuando falla la red', async () => {
    globalThis.fetch = vi.fn(() =>
      Promise.reject(new TypeError('Failed to fetch'))
    );

    render(<Register />);
    fillValidForm();
    fireEvent.click(screen.getByRole('button', { name: /registrarse/i }));

    await screen.findByText(
      /no se ha podido conectar con el servidor/i
    );
  });

  it('muestra error cuando la ciudad está vacía', async () => {
    render(<Register />);
    fillValidForm();
    fireEvent.change(screen.getByLabelText(/ciudad/i), {
      target: { value: '' },
    });
    fireEvent.click(screen.getByRole('button', { name: /registrarse/i }));

    expect(screen.getByText(/la ciudad es obligatoria/i)).toBeInTheDocument();
  });

  it('muestra error cuando el nivel no es válido', async () => {
    render(<Register />);
    fillValidForm();
    fireEvent.change(screen.getByLabelText(/nivel de juego/i), {
      target: { value: '' },
    });
    fireEvent.click(screen.getByRole('button', { name: /registrarse/i }));

    expect(
      screen.getByText(/selecciona un nivel/i)
    ).toBeInTheDocument();
  });

  it('muestra error cuando la disponibilidad de portero no es válida', async () => {
    render(<Register />);
    fillValidForm();
    fireEvent.change(screen.getByLabelText(/disponibilidad como portero/i), {
      target: { value: '' },
    });
    fireEvent.click(screen.getByRole('button', { name: /registrarse/i }));

    expect(
      screen.getByText(/selecciona 'si', 'no' o 'si_es_necesario'/i)
    ).toBeInTheDocument();
  });

  it('muestra error cuando no se aceptan los términos y no llama al backend', async () => {
    const fetchMock = vi.fn();
    globalThis.fetch = fetchMock;

    render(<Register />);
    // Rellena todo excepto el checkbox de términos
    fireEvent.change(screen.getByLabelText(/nombre completo/i), {
      target: { value: 'Juan Pérez' },
    });
    fireEvent.change(screen.getByLabelText(/nombre de usuario/i), {
      target: { value: 'juanperez' },
    });
    fireEvent.change(screen.getByLabelText(/correo electrónico/i), {
      target: { value: 'juan@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/contraseña/i), {
      target: { value: 'Aa1!bbbb' },
    });
    fireEvent.change(screen.getByLabelText(/ciudad/i), {
      target: { value: 'Cádiz' },
    });
    fireEvent.change(screen.getByLabelText(/nivel de juego/i), {
      target: { value: 'Principiante' },
    });
    fireEvent.change(screen.getByLabelText(/disponibilidad como portero/i), {
      target: { value: 'no' },
    });
    fireEvent.click(screen.getByRole('button', { name: /registrarse/i }));

    expect(fetchMock).not.toHaveBeenCalled();
    expect(
      screen.getByText(/debes aceptar los términos y la política de privacidad/i)
    ).toBeInTheDocument();
  });
});
