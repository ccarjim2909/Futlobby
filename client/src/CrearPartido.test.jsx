import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  render,
  screen,
  fireEvent,
  waitFor,
} from '@testing-library/react';
import { CrearPartido } from './CrearPartido.jsx';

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

  it('muestra errores de validación cuando los campos están vacíos y no llama al backend', async () => {
    const fetchMock = vi.fn();
    globalThis.fetch = fetchMock;

    render(<CrearPartido />);
    fireEvent.click(screen.getByRole('button', { name: /crear partido/i }));

    expect(fetchMock).not.toHaveBeenCalled();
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

  it('muestra error de modalidad inválida y no llama al backend', async () => {
    const fetchMock = vi.fn();
    globalThis.fetch = fetchMock;

    render(<CrearPartido />);
    fillValidForm();
    fireEvent.change(screen.getByLabelText(/modalidad/i), {
      target: { value: 'F9' },
    });
    fireEvent.click(screen.getByRole('button', { name: /crear partido/i }));

    expect(fetchMock).not.toHaveBeenCalled();
    expect(
      screen.getByText(/selecciona una modalidad: f5, f7 o f11/i)
    ).toBeInTheDocument();
  });

  it('muestra error de precio menor o igual a 0 y no llama al backend', async () => {
    const fetchMock = vi.fn();
    globalThis.fetch = fetchMock;

    render(<CrearPartido />);
    fillValidForm();
    fireEvent.change(screen.getByLabelText(/precio \(€\)/i), {
      target: { value: '0' },
    });
    fireEvent.click(screen.getByRole('button', { name: /crear partido/i }));

    expect(fetchMock).not.toHaveBeenCalled();
    expect(
      screen.getByText(/el precio debe ser un número mayor que 0/i)
    ).toBeInTheDocument();
  });

  it('muestra error de máximo de jugadores menor o igual a 0 y no llama al backend', async () => {
    const fetchMock = vi.fn();
    globalThis.fetch = fetchMock;

    render(<CrearPartido />);
    fillValidForm();
    fireEvent.change(screen.getByLabelText(/número máximo de jugadores/i), {
      target: { value: '0' },
    });
    fireEvent.click(screen.getByRole('button', { name: /crear partido/i }));

    expect(fetchMock).not.toHaveBeenCalled();
    expect(
      screen.getByText(
        /el número máximo de jugadores debe ser un entero mayor que 0/i
      )
    ).toBeInTheDocument();
  });

  it('muestra confirmación de éxito cuando el backend responde 201', async () => {
    globalThis.fetch = vi.fn(() => Promise.resolve(SUCCESS_RESPONSE));

    render(<CrearPartido />);
    fillValidForm();
    fireEvent.click(screen.getByRole('button', { name: /crear partido/i }));

    await screen.findByText(/partido creado/i);
    expect(screen.getByText(/has creado el partido correctamente/i)).toBeInTheDocument();
    expect(screen.getByText(/partido-123/i)).toBeInTheDocument();
  });

  it('muestra el mensaje del backend cuando falla la validación (400)', async () => {
    globalThis.fetch = vi.fn(() => Promise.resolve(ERROR_RESPONSE));

    render(<CrearPartido />);
    fillValidForm();
    fireEvent.click(screen.getByRole('button', { name: /crear partido/i }));

    await screen.findByText(/el título es obligatorio/i);
  });

  it('muestra mensaje genérico cuando falla la red', async () => {
    globalThis.fetch = vi.fn(() =>
      Promise.reject(new TypeError('Failed to fetch'))
    );

    render(<CrearPartido />);
    fillValidForm();
    fireEvent.click(screen.getByRole('button', { name: /crear partido/i }));

    await screen.findByText(
      /no se ha podido conectar con el servidor/i
    );
  });

  it('el desplegable de polideportivo está vacío al iniciar', () => {
    render(<CrearPartido />);
    expect(
      screen.getByLabelText(/polideportivo/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/seleccionar polideportivo…/i)
    ).toBeInTheDocument();
  });

  it('añadir polideportivo rellena el desplegable', async () => {
    render(<CrearPartido />);
    fireEvent.click(screen.getByRole('button', { name: /añadir polideportivo/i }));

    fireEvent.change(screen.getByLabelText(/nombre/i), {
      target: { value: 'Polideportivo Municipal' },
    });
    fireEvent.change(screen.getByLabelText(/dirección/i), {
      target: { value: 'Calle Mayor, 1' },
    });
    fireEvent.change(screen.getByLabelText(/ciudad/i), {
      target: { value: 'Cádiz' },
    });
    fireEvent.click(screen.getByRole('button', { name: /guardar polideportivo/i }));

    await waitFor(() =>
      expect(
        screen.getByText(/polideportivo municipal \(cádiz\)/i)
      ).toBeInTheDocument()
    );
  });
});
