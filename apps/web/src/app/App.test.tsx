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
  it('renderiza a página de login quando não autenticado', async () => {
    render(<App />);
    expect(await screen.findByRole('heading', { name: 'JIMUR CONECT' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Entrar' })).toBeInTheDocument();
  });
});
