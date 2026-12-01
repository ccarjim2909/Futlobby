import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from './App.jsx';

const originalFetch = globalThis.fetch;

beforeEach(() => {
  globalThis.fetch = originalFetch;
  vi.restoreAllMocks();
});

afterEach(() => {
  globalThis.fetch = originalFetch;
});

describe('App', () => {
  it('renderiza el nombre del proyecto Futlobby', () => {
    render(<App />);
    expect(screen.getByText(/^Futlobby$/)).toBeInTheDocument();
  });

  it('muestra "Consultando el estado de la API..." mientras fetch está en curso', () => {
    globalThis.fetch = vi.fn(() => new Promise(() => {}));
    render(<App />);
    expect(screen.getByText('Consultando el estado de la API...')).toBeInTheDocument();
  });

  it('muestra "La API responde y MongoDB también" cuando la API responde 200', async () => {
    globalThis.fetch = vi.fn(() => Promise.resolve({ ok: true, status: 200 }));
    render(<App />);
    await screen.findByText('La API responde y MongoDB también');
  });

  it('muestra "La API responde, pero MongoDB no está disponible" cuando la API responde 503', async () => {
    globalThis.fetch = vi.fn(() => Promise.resolve({ ok: false, status: 503 }));
    render(<App />);
    await screen.findByText('La API responde, pero MongoDB no está disponible');
  });

  it('muestra "No se ha podido consultar la API" cuando falla la red', async () => {
    globalThis.fetch = vi.fn(() => Promise.reject(new TypeError('Failed to fetch')));
    render(<App />);
    await screen.findByText('No se ha podido consultar la API');
  });
});
