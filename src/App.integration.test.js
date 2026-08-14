import { render, screen, fireEvent, act } from '@testing-library/react';
import App from './App';

function getInput() {
  return screen.getByLabelText('área de digitação');
}

function type(text) {
  const input = getInput();
  text.split('').forEach((key) => fireEvent.keyDown(input, { key }));
}

function visibleWords(container) {
  return Array.from(container.querySelectorAll('.word')).map((w) => w.textContent);
}

beforeEach(() => localStorage.clear());

test('marca letras certas e erradas enquanto digita', () => {
  const { container } = render(<App />);
  const word = visibleWords(container)[0];

  type(word[0]);
  expect(container.querySelectorAll('.letter.correct').length).toBe(1);

  // um caractere que com certeza não é o esperado
  type(word[1] === 'z' ? 'x' : 'z');
  expect(container.querySelectorAll('.letter.incorrect').length).toBe(1);

  fireEvent.keyDown(getInput(), { key: 'Backspace' });
  expect(container.querySelectorAll('.letter.incorrect').length).toBe(0);
});

test('completa um teste de 10 palavras e mostra o resultado', () => {
  const { container } = render(<App />);

  fireEvent.click(screen.getByText('palavras'));
  fireEvent.click(screen.getByText('10'));

  const words = visibleWords(container);
  expect(words.length).toBe(10);

  words.forEach((word, i) => {
    type(word);
    if (i < words.length - 1) type(' ');
  });

  expect(screen.getByText('precisão')).toBeInTheDocument();
  expect(screen.getByText('consistência')).toBeInTheDocument();
  // digitação sem erros: precisão de 100%
  expect(
    screen.getByText('precisão').parentElement.querySelector('.value')
      .textContent
  ).toBe('100%');
  expect(screen.getByText('10 palavras', { exact: false })).toBeInTheDocument();
});

test('modo tempo faz a contagem regressiva e encerra sozinho', () => {
  jest.useFakeTimers();
  try {
    const { container } = render(<App />);
    fireEvent.click(screen.getByText('tempo'));
    fireEvent.click(screen.getByText('15'));

    type(visibleWords(container)[0][0]);

    act(() => jest.advanceTimersByTime(5000));
    expect(container.querySelector('.live-stat').textContent).toBe('10');

    act(() => jest.advanceTimersByTime(10500));
    expect(screen.getByText('wpm')).toBeInTheDocument();
    expect(screen.getByText('15s')).toBeInTheDocument();
  } finally {
    jest.useRealTimers();
  }
});

test('Tab reinicia o teste', () => {
  const { container } = render(<App />);
  const first = visibleWords(container)[0];

  type(first.slice(0, 3));
  expect(container.querySelectorAll('.letter.correct').length).toBe(3);

  fireEvent.keyDown(getInput(), { key: 'Tab' });
  expect(container.querySelectorAll('.letter.correct').length).toBe(0);
});

test('palavra incompleta fica marcada como erro', () => {
  const { container } = render(<App />);
  const [first] = visibleWords(container);

  type(`${first.slice(0, 2)} `);
  expect(container.querySelector('.word.error')).toBeTruthy();
  expect(container.querySelectorAll('.letter.missed').length).toBe(
    first.length - 2
  );
});
