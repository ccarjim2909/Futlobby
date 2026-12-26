import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  render,
  screen,
  waitFor,
  fireEvent,
} from '@testing-library/react';
import { PartidosPublicos } from './PartidosPublicos.jsx';

const originalFetch = globalThis.fetch;

beforeEach(() => {
  globalThis.fetch = originalFetch;
  vi.restoreAllMocks();
});

afterEach(() => {
  globalThis.fetch = originalFetch;
});

const partidosValidos = {
  ok: true,
  status: 200,
  json: async () => ({
    partidos: [
      {
        id: '64f8a1000000000000000001',
        título: 'Partido amistoso público',
        fecha: '2026-12-20T18:00:00.000Z',
        hora: '18:00',
        modalidad: 'F7',
        precio: 10,
        maximoJugadores: 10,
        organizador: { name: 'Organizador Público', email: 'org@test.com' },
        polideportivo: {
          nombre: 'Polideportivo Central',
          direccion: 'Calle Mayor 1',
          ciudad: 'Cádiz',
        },
      },
    ],
  }),
};

const partidosVacios = {
  ok: true,
  status: 200,
  json: async () => ({ partidos: [] }),
};

const errorRespuesta = {
  ok: false,
  status: 500,
  json: async () => ({ error: 'Error interno del servidor' }),
};

describe('PartidosPublicos', () => {
  it('muestra estado de carga mientras se obtienen los partidos públicos', async () => {
    globalThis.fetch = vi.fn(() =>
      new Promise((resolve) => setTimeout(() => resolve(partidosValidos), 200))
    );

    render(<PartidosPublicos />);
    expect(screen.getByText(/cargando partidos disponibles/i)).toBeInTheDocument();

    await waitFor(() =>
      expect(screen.getByText(/partido amistoso público/i)).toBeInTheDocument()
    );
  });

  it('muestra los partidos públicos con fecha, hora, modalidad, ubicación, precio y plazas', async () => {
    globalThis.fetch = vi.fn(() => Promise.resolve(partidosValidos));

    render(<PartidosPublicos />);

    await waitFor(() =>
      expect(screen.getByText(/partido amistoso público/i)).toBeInTheDocument()
    );
    expect(screen.getByText(/18:00/i)).toBeInTheDocument();
    expect(screen.getByText(/f7/i)).toBeInTheDocument();
    expect(screen.getByText(/polideportivo central/i)).toBeInTheDocument();
    expect(screen.getByText(/cádiz/i)).toBeInTheDocument();
    expect(screen.getByText(/10 €/i)).toBeInTheDocument();
    expect(screen.getByText(/plazas:/i)).toBeInTheDocument();
  });

  it('muestra mensaje cuando no hay partidos públicos disponibles', async () => {
    globalThis.fetch = vi.fn(() => Promise.resolve(partidosVacios));

    render(<PartidosPublicos />);

    await waitFor(() =>
      expect(
        screen.getByText(/no hay partidos disponibles en este momento/i)
      ).toBeInTheDocument()
    );
  });

  it('muestra mensaje de error cuando la API falla', async () => {
    globalThis.fetch = vi.fn(() => Promise.resolve(errorRespuesta));

    render(<PartidosPublicos />);

    await waitFor(() =>
      expect(screen.getByText(/error interno del servidor/i)).toBeInTheDocument()
    );
    expect(
      screen.getByRole('button', { name: /volver a intentar/i })
    ).toBeInTheDocument();
  });

  it('muestra mensaje genérico cuando falla la red', async () => {
    globalThis.fetch = vi.fn(() =>
      Promise.reject(new TypeError('Failed to fetch'))
    );

    render(<PartidosPublicos />);

    await waitFor(() =>
      expect(screen.getByText(/no se ha podido conectar con el servidor/i)).toBeInTheDocument()
    );
  });

  it('vuelve a intentar la consulta tras un error al pulsar el botón', async () => {
    const fallarPrimero = vi.fn(() => Promise.resolve(errorRespuesta));
    const tenerExito = vi.fn(() => Promise.resolve(partidosValidos));

    globalThis.fetch = fallarPrimero;

    render(<PartidosPublicos />);

    await waitFor(() =>
      expect(screen.getByText(/error interno del servidor/i)).toBeInTheDocument()
    );

    // El reintentar usará la nueva implementación de fetch.
    globalThis.fetch = tenerExito;

    fireEvent.click(screen.getByRole('button', { name: /volver a intentar/i }));

    await waitFor(() =>
      expect(screen.getByText(/partido amistoso público/i)).toBeInTheDocument()
    );
  });
});
