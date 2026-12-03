import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from './App';

describe('App', () => {
  it('renderiza o cabeçalho institucional da fundação', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: 'JIMUR CONECT' })).toBeInTheDocument();
    expect(screen.getByText(/Fundação técnica em preparação/i)).toBeInTheDocument();
  });
});
