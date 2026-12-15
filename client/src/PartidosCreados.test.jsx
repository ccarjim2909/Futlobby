import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { PartidosCreados } from './PartidosCreados.jsx';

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
        título: 'Partido amistoso',
        fecha: '2026-12-20T18:00:00.000Z',
        hora: '18:00',
        modalidad: 'F7',
        precio: 10,
        maximoJugadores: 10,
        organizador: { name: 'Organizador Test', email: 'organizador@test.com' },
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

describe('PartidosCreados', () => {
  it('muestra estado de carga mientras se obtienen los partidos', async () => {
    globalThis.fetch = vi.fn(() =>
      new Promise((resolve) => setTimeout(() => resolve(partidosValidos), 200))
    );

    render(<PartidosCreados />);
    expect(screen.getByText(/cargando partidos/i)).toBeInTheDocument();

    await waitFor(() => expect(screen.getByText(/partido amistoso/i)).toBeInTheDocument());
  });

  it('muestra los partidos con título, fecha, hora, modalidad, precio, plazas y organizador', async () => {
    globalThis.fetch = vi.fn(() => Promise.resolve(partidosValidos));

    render(<PartidosCreados />);

    await waitFor(() => expect(screen.getByText(/partido amistoso/i)).toBeInTheDocument());
    expect(screen.getByText(/18:00/i)).toBeInTheDocument();
    expect(screen.getByText(/f7/i)).toBeInTheDocument();
    expect(screen.getByText(/10 €/i)).toBeInTheDocument();
    expect(screen.getByText(/plazas:/i)).toBeInTheDocument();
    expect(screen.getByText(/Organizador Test/i)).toBeInTheDocument();
    expect(screen.getByText(/organizador test/i)).toBeInTheDocument();
  });

  it('muestra mensaje cuando no hay partidos creados', async () => {
    globalThis.fetch = vi.fn(() => Promise.resolve(partidosVacios));

    render(<PartidosCreados />);

    await waitFor(() =>
      expect(
        screen.getByText(/vaya, parece que no hay partidos planeados/i)
      ).toBeInTheDocument()
    );
    expect(
      screen.getByRole('button', { name: /¿te animas a crear tu uno\?/i })
    ).toBeInTheDocument();
  });

  it('muestra mensaje de error cuando la petición falla', async () => {
    globalThis.fetch = vi.fn(() => Promise.resolve(errorRespuesta));

    render(<PartidosCreados />);

    await waitFor(() =>
      expect(screen.getByText(/error interno del servidor/i)).toBeInTheDocument()
    );
  });

  it('muestra mensaje genérico cuando falla la red', async () => {
    globalThis.fetch = vi.fn(() =>
      Promise.reject(new TypeError('Failed to fetch'))
    );

    render(<PartidosCreados />);

    await waitFor(() =>
      expect(screen.getByText(/no se ha podido conectar con el servidor/i)).toBeInTheDocument()
    );
  });
});
