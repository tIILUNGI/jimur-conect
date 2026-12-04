import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { App } from './App';

vi.mock('../lib/api', () => ({
  api: {
    get: vi.fn().mockRejectedValue(new Error('unauth')),
    post: vi.fn(),
    interceptors: { response: { use: vi.fn() } },
  },
}));

describe('App', () => {
  it('renderiza a landing page pública', async () => {
    render(<App />);
    expect(await screen.findByRole('heading', { name: /Convertidos e santificados/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Área reservada/i })).toBeInTheDocument();
  });
});
