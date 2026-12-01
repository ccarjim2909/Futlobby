import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from './App.jsx';

describe('App', () => {
  it('renderiza el nombre del proyecto Futlobby', () => {
    render(<App />);
    expect(screen.getByText(/^Futlobby$/)).toBeInTheDocument();
  });
});
