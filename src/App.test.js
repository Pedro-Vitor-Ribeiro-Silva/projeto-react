import { render, screen } from '@testing-library/react';
import App from './App';

test('renderiza a área de digitação com palavras', () => {
  const { container } = render(<App />);
  expect(screen.getByLabelText('área de digitação')).toBeInTheDocument();
  expect(container.querySelectorAll('.word').length).toBeGreaterThan(0);
});

test('mostra os modos de teste', () => {
  render(<App />);
  expect(screen.getByText('tempo')).toBeInTheDocument();
  expect(screen.getByText('palavras')).toBeInTheDocument();
});
