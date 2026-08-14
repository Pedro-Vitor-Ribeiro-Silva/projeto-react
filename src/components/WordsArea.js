import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';

const VISIBLE_LINES = 3;

/**
 * Área de digitação: renderiza as palavras letra a letra, posiciona o cursor
 * sobre a letra atual e rola o texto mantendo a linha ativa no meio.
 */
export default function WordsArea({ words, typed, wordIndex, status, blurred }) {
  const containerRef = useRef(null);
  const wordsRef = useRef(null);
  const [caret, setCaret] = useState({ left: 0, top: 0, height: 0 });
  const [offset, setOffset] = useState(0);
  const [lineHeight, setLineHeight] = useState(0);

  const currentInput = typed[wordIndex] || '';

  useLayoutEffect(() => {
    const root = wordsRef.current;
    if (!root) return;
    const active = root.querySelector('.word.active');
    if (!active) return;

    const letters = active.querySelectorAll('.letter');
    const idx = currentInput.length;
    let left;
    let top;
    let height;

    if (letters.length === 0) {
      left = active.offsetLeft;
      top = active.offsetTop;
      height = active.offsetHeight;
    } else if (idx < letters.length) {
      const letter = letters[idx];
      left = letter.offsetLeft;
      top = letter.offsetTop;
      height = letter.offsetHeight;
    } else {
      const letter = letters[letters.length - 1];
      left = letter.offsetLeft + letter.offsetWidth;
      top = letter.offsetTop;
      height = letter.offsetHeight;
    }

    // cursor um pouco menor que a linha, centralizado nela
    setCaret({ left, top: top + height * 0.14, height: height * 0.72 });

    // rolagem: mantém a linha ativa como segunda linha visível
    const lh = active.offsetHeight;
    setLineHeight(lh);
    const line = lh ? Math.round(top / lh) : 0;
    const target = Math.max(0, line - 1) * lh;
    setOffset(target);
  }, [currentInput, wordIndex, words, typed]);

  // reposiciona o cursor quando a janela muda de tamanho
  useEffect(() => {
    const onResize = () => setCaret((c) => ({ ...c }));
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Renderiza sempre a partir da primeira palavra: cortar o início mudaria o
  // layout das linhas e faria a rolagem saltar. O corte no fim é seguro.
  const from = 0;
  const to = Math.min(words.length, wordIndex + 120);

  return (
    <div
      className={`words-container${blurred ? ' blurred' : ''}`}
      ref={containerRef}
      style={{ height: lineHeight ? lineHeight * VISIBLE_LINES : undefined }}
    >
      <div
        className="words"
        ref={wordsRef}
        style={{ transform: `translateY(${-offset}px)` }}
      >
        {words.slice(from, to).map((word, i) => {
          const index = from + i;
          const input = typed[index] || '';
          const isActive = index === wordIndex;
          const done = index < wordIndex;
          const hasError = done && input !== word;
          const length = Math.max(word.length, input.length);
          const letters = [];

          for (let j = 0; j < length; j += 1) {
            const expected = word[j];
            const got = input[j];
            let className = 'letter';
            if (got === undefined) {
              if (done) className += ' missed';
            } else if (expected === undefined) {
              className += ' extra';
            } else if (got === expected) {
              className += ' correct';
            } else {
              className += ' incorrect';
            }
            letters.push(
              <span className={className} key={j}>
                {expected === undefined ? got : expected}
              </span>
            );
          }

          return (
            <div
              className={`word${isActive ? ' active' : ''}${
                hasError ? ' error' : ''
              }`}
              key={index}
            >
              {letters}
            </div>
          );
        })}
        <span
          className={`caret${status === 'running' ? '' : ' blink'}`}
          style={{
            left: caret.left,
            top: caret.top,
            height: caret.height || undefined,
          }}
        />
      </div>
    </div>
  );
}
