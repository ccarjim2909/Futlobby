import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { PartidoDetalle } from './PartidoDetalle.jsx';

const originalFetch = globalThis.fetch;

beforeEach(() => {
  globalThis.fetch = originalFetch;
  vi.restoreAllMocks();
});

afterEach(() => {
  globalThis.fetch = originalFetch;
});

const partidoValido = {
  ok: true,
  status: 200,
  json: async () => ({
    partido: {
      id: '64f8a1000000000000000001',
      título: 'Partido amistoso',
      fecha: '2026-12-20T18:00:00.000Z',
      hora: '18:00',
      modalidad: 'F7',
      precio: 10,
      maximoJugadores: 10,
      estado: 'abierta',
      plazasOcupadas: 3,
      organizador: { name: 'Organizador Test', email: 'org@test.com' },
      polideportivo: {
        nombre: 'Polideportivo Central',
        direccion: 'Calle Mayor 1',
        ciudad: 'Cádiz',
      },
    },
  }),
};

const partidoNoDisponible = {
  ok: true,
  status: 200,
  json: async () => ({
    partido: {
      id: '64f8a1000000000000000002',
      título: 'Partido completo',
      fecha: '2026-12-21T19:00:00.000Z',
      hora: '19:00',
      modalidad: 'F5',
      precio: 15,
      maximoJugadores: 8,
      estado: 'completa',
      plazasOcupadas: 8,
      organizador: { name: 'Otro', email: 'otro@test.com' },
      polideportivo: {
        nombre: 'Polideportivo Norte',
        direccion: 'Calle Secundaria 2',
        ciudad: 'Sevilla',
      },
    },
  }),
};

const error404 = {
  ok: false,
  status: 404,
  json: async () => ({ error: 'Partido no encontrado' }),
};

const errorRespuesta = {
  ok: false,
  status: 500,
  json: async () => ({ error: 'Error interno del servidor' }),
};

describe('PartidoDetalle', () => {
  it('muestra estado de carga mientras se obtiene el partido', async () => {
    globalThis.fetch = vi.fn(() =>
      new Promise((resolve) => setTimeout(() => resolve(partidoValido), 200))
    );

    render(<PartidoDetalle partidoId="64f8a1000000000000000001" />);
    expect(screen.getByText(/cargando partido/i)).toBeInTheDocument();

    await waitFor(() =>
      expect(screen.getByText(/partido amistoso/i)).toBeInTheDocument()
    );
  });

  it('muestra los datos completos del partido: fecha, hora, modalidad, ubicación, precio y plazas', async () => {
    globalThis.fetch = vi.fn(() => Promise.resolve(partidoValido));

    render(<PartidoDetalle partidoId="64f8a1000000000000000001" />);

    await waitFor(() =>
      expect(screen.getByText(/partido amistoso/i)).toBeInTheDocument()
    );
    expect(screen.getByText(/18:00/i)).toBeInTheDocument();
    expect(screen.getByText(/f7/i)).toBeInTheDocument();
    expect(screen.getByText(/polideportivo central/i)).toBeInTheDocument();
    expect(screen.getByText(/cádiz/i)).toBeInTheDocument();
    expect(screen.getByText(/10 €/i)).toBeInTheDocument();
    expect(screen.getByText(/plazas totales:/i)).toBeInTheDocument();
    expect(screen.getByText(/plazas libres:/i)).toBeInTheDocument();
    const plazasLibresEl = screen.getByText(/plazas libres:/i);
    expect(plazasLibresEl.parentElement).toHaveTextContent(/7/); // 10 - 3
    expect(screen.getByText(/abierta/i)).toBeInTheDocument();
    expect(screen.getByText(/organizador test/i)).toBeInTheDocument();
  });

  it('muestra mensaje cuando el partido no existe (404) y no presenta información del partido', async () => {
    globalThis.fetch = vi.fn(() => Promise.resolve(error404));

    render(<PartidoDetalle partidoId="64f8a1000000000000000999" />);

    await waitFor(() =>
      expect(screen.getByText(/partido no encontrado/i)).toBeInTheDocument()
    );
    expect(screen.queryByText(/partido amistoso/i)).not.toBeInTheDocument();
  });

  it('muestra mensaje cuando el partido ya no está disponible y no presenta sus datos', async () => {
    globalThis.fetch = vi.fn(() => Promise.resolve(partidoNoDisponible));

    render(<PartidoDetalle partidoId="64f8a1000000000000000002" />);

    await waitFor(() =>
      expect(
        screen.getByText(/ya no está disponible para apuntarse/i)
      ).toBeInTheDocument()
    );
    expect(screen.queryByText(/partido completo/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/15 €/i)).not.toBeInTheDocument();
  });

  it('muestra mensaje genérico cuando falla la red', async () => {
    globalThis.fetch = vi.fn(() =>
      Promise.reject(new TypeError('Failed to fetch'))
    );

    render(<PartidoDetalle partidoId="64f8a1000000000000000001" />);

    await waitFor(() =>
      expect(screen.getByText(/no se ha podido conectar con el servidor/i)).toBeInTheDocument()
    );
  });

  it('muestra mensaje de error cuando la API responde error', async () => {
    globalThis.fetch = vi.fn(() => Promise.resolve(errorRespuesta));

    render(<PartidoDetalle partidoId="64f8a1000000000000000001" />);

    await waitFor(() =>
      expect(screen.getByText(/error interno del servidor/i)).toBeInTheDocument()
    );
  });
});
