import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  render,
  screen,
  fireEvent,
  waitFor,
} from '@testing-library/react';
import { CrearPartido } from './CrearPartido.jsx';

const originalFetch = globalThis.fetch;

const POLIDEPORTIVOS_VACIOS = {
  ok: true,
  status: 200,
  json: async () => ({
    message: 'Polideportivos disponibles',
    polideportivos: [],
  }),
};

const POLIDEPORTIVOS_LIST = {
  ok: true,
  status: 200,
  json: async () => ({
    message: 'Polideportivos disponibles',
    polideportivos: [
      { id: 'pol-1', nombre: 'polideportivo municipal', direccion: 'Calle Mayor, 1', ciudad: 'Cádiz' },
    ],
  }),
};

const POLIDEPORTIVO_CREADO = {
  ok: true,
  status: 201,
  json: async () => ({
    message: 'Polideportivo registrado correctamente',
    polideportivo: {
      id: 'pol-nuevo',
      nombre: 'polideportivo nuevo',
      direccion: 'Calle Nueva, 2',
      ciudad: 'Sevilla',
    },
  }),
};

const DUPLICADO_ERROR = {
  ok: false,
  status: 409,
  json: async () => ({ error: 'Ya existe este polideportivo' }),
};

const SUCCESS_RESPONSE = {
  ok: true,
  status: 201,
  json: async () => ({
    message: 'Partido creado correctamente',
    partido: { id: 'partido-123' },
  }),
};

const ERROR_RESPONSE = {
  ok: false,
  status: 400,
  json: async () => ({ error: 'El título es obligatorio' }),
};

const CSRF_TOKEN_RESPONSE = {
  ok: true,
  status: 200,
  json: async () => ({ token: 'csrf-token-test' }),
};

const fillValidForm = () => {
  fireEvent.change(screen.getByLabelText(/título/i), {
    target: { value: 'Partido de prueba' },
  });
  fireEvent.change(screen.getByLabelText(/fecha/i), {
    target: { value: '2026-12-20' },
  });
  fireEvent.change(screen.getByLabelText(/hora/i), {
    target: { value: '18:00' },
  });
  fireEvent.change(screen.getByLabelText(/modalidad/i), {
    target: { value: 'F7' },
  });
  fireEvent.change(screen.getByLabelText(/precio \(€\)/i), {
    target: { value: '10' },
  });
  fireEvent.change(screen.getByLabelText(/número máximo de jugadores/i), {
    target: { value: '10' },
  });
};

const mockFetch = (responsesByUrl) => {
  globalThis.fetch = vi.fn(async (url) => {
    const response = responsesByUrl[url];
    if (!response) {
      return {
        ok: false,
        status: 404,
        json: async () => ({ error: 'Not found' }),
      };
    }
    return response;
  });
};

beforeEach(() => {
  globalThis.fetch = originalFetch;
  vi.restoreAllMocks();
  // Por defecto, el usoEffect de cargar polideportivos obtiene una lista vacía
  mockFetch({ '/api/polideportivos': POLIDEPORTIVOS_VACIOS });
});

afterEach(() => {
  globalThis.fetch = originalFetch;
});

describe('CrearPartido', () => {
  it('renderiza el formulario de creación de partido con sus campos y botón', () => {
    render(<CrearPartido />);
    expect(screen.getByLabelText(/título/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/fecha/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/hora/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/modalidad/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/precio \(€\)/i)).toBeInTheDocument();
    expect(
      screen.getByLabelText(/número máximo de jugadores/i)
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /crear partido/i })).toBeInTheDocument();
  });

  it('muestra errores de validación cuando los campos están vacíos y no llama al backend para crear partido', async () => {
    render(<CrearPartido />);
    fireEvent.click(screen.getByRole('button', { name: /crear partido/i }));

    // Solo se llamó a fetch para cargar polideportivos (GET /api/polideportivos)
    const partidoCalls = globalThis.fetch.mock.calls.filter(
      (call) => call[0] === '/api/partidos'
    );
    expect(partidoCalls).toHaveLength(0);
    expect(screen.getByText(/el título es obligatorio/i)).toBeInTheDocument();
    expect(screen.getByText(/la fecha es obligatoria/i)).toBeInTheDocument();
    expect(screen.getByText(/la hora es obligatoria/i)).toBeInTheDocument();
    expect(
      screen.getByText(/selecciona una modalidad: f5, f7 o f11/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/el precio debe ser un número mayor que 0/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        /el número máximo de jugadores debe ser un entero mayor que 0/i
      )
    ).toBeInTheDocument();
  });

  it('muestra error de modalidad inválida y no llama al backend para crear partido', async () => {
    render(<CrearPartido />);
    fillValidForm();
    fireEvent.change(screen.getByLabelText(/modalidad/i), {
      target: { value: 'F9' },
    });
    fireEvent.click(screen.getByRole('button', { name: /crear partido/i }));

    const partidoCalls = globalThis.fetch.mock.calls.filter(
      (call) => call[0] === '/api/partidos'
    );
    expect(partidoCalls).toHaveLength(0);
    expect(
      screen.getByText(/selecciona una modalidad: f5, f7 o f11/i)
    ).toBeInTheDocument();
  });

  it('muestra error de precio menor o igual a 0 y no llama al backend para crear partido', async () => {
    render(<CrearPartido />);
    fillValidForm();
    fireEvent.change(screen.getByLabelText(/precio \(€\)/i), {
      target: { value: '0' },
    });
    fireEvent.click(screen.getByRole('button', { name: /crear partido/i }));

    const partidoCalls = globalThis.fetch.mock.calls.filter(
      (call) => call[0] === '/api/partidos'
    );
    expect(partidoCalls).toHaveLength(0);
    expect(
      screen.getByText(/el precio debe ser un número mayor que 0/i)
    ).toBeInTheDocument();
  });

  it('muestra error de máximo de jugadores menor o igual a 0 y no llama al backend para crear partido', async () => {
    render(<CrearPartido />);
    fillValidForm();
    fireEvent.change(screen.getByLabelText(/número máximo de jugadores/i), {
      target: { value: '0' },
    });
    fireEvent.click(screen.getByRole('button', { name: /crear partido/i }));

    const partidoCalls = globalThis.fetch.mock.calls.filter(
      (call) => call[0] === '/api/partidos'
    );
    expect(partidoCalls).toHaveLength(0);
    expect(
      screen.getByText(
        /el número máximo de jugadores debe ser un entero mayor que 0/i
      )
    ).toBeInTheDocument();
  });

  it('muestra confirmación de éxito cuando el backend responde 201', async () => {
    mockFetch({
      '/api/polideportivos': POLIDEPORTIVOS_VACIOS,
      '/api/csrf-token': CSRF_TOKEN_RESPONSE,
      '/api/partidos': SUCCESS_RESPONSE,
    });

    render(<CrearPartido />);
    fillValidForm();
    fireEvent.click(screen.getByRole('button', { name: /crear partido/i }));

    await screen.findByText(/partido creado/i);
    expect(screen.getByText(/has creado el partido correctamente/i)).toBeInTheDocument();
    expect(screen.getByText(/partido-123/i)).toBeInTheDocument();
  });

  it('muestra el mensaje del backend cuando falla la validación (400)', async () => {
    mockFetch({
      '/api/polideportivos': POLIDEPORTIVOS_VACIOS,
      '/api/csrf-token': CSRF_TOKEN_RESPONSE,
      '/api/partidos': ERROR_RESPONSE,
    });

    render(<CrearPartido />);
    fillValidForm();
    fireEvent.click(screen.getByRole('button', { name: /crear partido/i }));

    await screen.findByText(/el título es obligatorio/i);
  });

  it('muestra mensaje genérico cuando falla la red', async () => {
    globalThis.fetch = vi.fn(async (url) => {
      if (url === '/api/polideportivos') {
        return POLIDEPORTIVOS_VACIOS;
      }
      if (url === '/api/csrf-token') {
        return CSRF_TOKEN_RESPONSE;
      }
      if (url === '/api/partidos') {
        return Promise.reject(new TypeError('Failed to fetch'));
      }
      return { ok: false, status: 404, json: async () => ({ error: 'Not found' }) };
    });

    render(<CrearPartido />);
    fillValidForm();
    fireEvent.click(screen.getByRole('button', { name: /crear partido/i }));

    await screen.findByText(
      /no se ha podido conectar con el servidor/i
    );
  });

  it('carga los polideportivos disponibles al montar el formulario', async () => {
    mockFetch({ '/api/polideportivos': POLIDEPORTIVOS_LIST });

    render(<CrearPartido />);

    await waitFor(() =>
      expect(screen.getByText(/polideportivo municipal \(cádiz\)/i)).toBeInTheDocument()
    );
  });

  it('registra un polideportivo nuevo vía API y lo añade al desplegable', async () => {
    // Interceptamos POST a /api/polideportivos por separado
    globalThis.fetch = vi.fn(async (url, options) => {
      if (url === '/api/csrf-token') {
        return CSRF_TOKEN_RESPONSE;
      }
      if (url === '/api/polideportivos' && options && options.method === 'POST') {
        return POLIDEPORTIVO_CREADO;
      }
      if (url === '/api/polideportivos') {
        return POLIDEPORTIVOS_LIST;
      }
      return { ok: false, status: 404, json: async () => ({ error: 'Not found' }) };
    });

    render(<CrearPartido />);

    await waitFor(() =>
      expect(screen.getByText(/polideportivo municipal \(cádiz\)/i)).toBeInTheDocument()
    );

    fireEvent.click(screen.getByRole('button', { name: /añadir polideportivo/i }));

    fireEvent.change(screen.getByLabelText(/nombre/i), {
      target: { value: 'Polideportivo Nuevo' },
    });
    fireEvent.change(screen.getByLabelText(/dirección/i), {
      target: { value: 'Calle Nueva, 2' },
    });
    fireEvent.change(screen.getByLabelText(/ciudad/i), {
      target: { value: 'Sevilla' },
    });
    fireEvent.click(screen.getByRole('button', { name: /guardar polideportivo/i }));

    await waitFor(() =>
      expect(screen.getByText(/polideportivo nuevo \(sevilla\)/i)).toBeInTheDocument()
    );
  });

  it('muestra el mensaje de duplicado exactamente cuando ya existe un polideportivo con el mismo nombre', async () => {
    globalThis.fetch = vi.fn(async (url, options) => {
      if (url === '/api/csrf-token') {
        return CSRF_TOKEN_RESPONSE;
      }
      if (url === '/api/polideportivos' && options && options.method === 'GET') {
        return POLIDEPORTIVOS_LIST;
      }
      if (url === '/api/polideportivos' && options && options.method === 'POST') {
        return DUPLICADO_ERROR;
      }
      return { ok: false, status: 404, json: async () => ({ error: 'Not found' }) };
    });

    render(<CrearPartido />);

    await waitFor(() =>
      expect(screen.getByText(/polideportivo municipal \(cádiz\)/i)).toBeInTheDocument()
    );

    fireEvent.click(screen.getByRole('button', { name: /añadir polideportivo/i }));

    fireEvent.change(screen.getByLabelText(/nombre/i), {
      target: { value: 'POLIDEPOLIDE MUNICIPAL' },
    });
    fireEvent.change(screen.getByLabelText(/dirección/i), {
      target: { value: 'Calle Mayor, 1' },
    });
    fireEvent.change(screen.getByLabelText(/ciudad/i), {
      target: { value: 'Cádiz' },
    });
    fireEvent.click(screen.getByRole('button', { name: /guardar polideportivo/i }));

    await waitFor(() =>
      expect(screen.getByText(/ya existe este polideportivo/i)).toBeInTheDocument()
    );
  });

  it('envía el polideportivo seleccionado al crear el partido', async () => {
    globalThis.fetch = vi.fn(async (url, options) => {
      if (url === '/api/csrf-token') {
        return CSRF_TOKEN_RESPONSE;
      }
      if (url === '/api/polideportivos' && options && options.method === 'GET') {
        return POLIDEPORTIVOS_LIST;
      }
      if (url === '/api/partidos' && options && options.method === 'POST') {
        return SUCCESS_RESPONSE;
      }
      return { ok: false, status: 404, json: async () => ({ error: 'Not found' }) };
    });

    render(<CrearPartido />);

    await waitFor(() =>
      expect(screen.getByText(/polideportivo municipal \(cádiz\)/i)).toBeInTheDocument()
    );

    fillValidForm();
    fireEvent.change(screen.getByLabelText(/polideportivo/i), {
      target: { value: 'pol-1' },
    });
    fireEvent.click(screen.getByRole('button', { name: /crear partido/i }));

    await waitFor(() =>
      expect(screen.getByText(/partido creado/i)).toBeInTheDocument()
    );

    const partidoCall = globalThis.fetch.mock.calls.find(
      (call) => call[0] === '/api/partidos'
    );
    expect(partidoCall).toBeDefined();
    const body = JSON.parse(partidoCall[1].body);
    expect(body.polideportivo).toBe('pol-1');
  });
});
