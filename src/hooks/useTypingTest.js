import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { generateWords } from '../data/words';

const BATCH = 25;
const EXTRA_LIMIT = 10; // letras a mais que o usuário pode digitar por palavra

/**
 * Compara o que foi digitado com as palavras alvo e devolve a contagem de
 * caracteres corretos, errados, extras e não digitados.
 *
 * O espaço entre duas palavras conta como caractere correto quando a palavra
 * anterior foi digitada por completo — é assim que o Monkeytype calcula.
 */
function computeCharStats(words, typed, wordIndex) {
  let correct = 0;
  let incorrect = 0;
  let extra = 0;
  let missed = 0;

  for (let i = 0; i <= wordIndex && i < words.length; i += 1) {
    const word = words[i];
    const input = typed[i] || '';
    const isCurrent = i === wordIndex;

    for (let j = 0; j < input.length; j += 1) {
      if (j >= word.length) extra += 1;
      else if (input[j] === word[j]) correct += 1;
      else incorrect += 1;
    }

    if (!isCurrent) {
      if (input.length < word.length) missed += word.length - input.length;
      // espaço digitado depois da palavra
      if (input === word) correct += 1;
      else incorrect += 1;
    }
  }

  return { correct, incorrect, extra, missed };
}

function wpmFrom(chars, seconds) {
  if (seconds <= 0) return 0;
  return (chars / 5) / (seconds / 60);
}

function consistencyFrom(samples) {
  const values = samples.filter((v) => v > 0);
  if (values.length < 2) return 100;
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  if (mean === 0) return 0;
  const variance =
    values.reduce((acc, v) => acc + (v - mean) ** 2, 0) / values.length;
  const cv = Math.sqrt(variance) / mean;
  return Math.max(0, Math.min(100, (1 - cv) * 100));
}

export default function useTypingTest(config) {
  const { mode, duration, wordCount, language, punctuation, numbers } = config;

  const [words, setWords] = useState(() =>
    generateWords(
      mode === 'time' ? BATCH * 2 : wordCount,
      language,
      punctuation,
      numbers
    )
  );
  const [typed, setTyped] = useState(['']);
  const [wordIndex, setWordIndex] = useState(0);
  const [status, setStatus] = useState('idle'); // idle | running | finished
  const [elapsed, setElapsed] = useState(0); // ms
  const [result, setResult] = useState(null);

  const startRef = useRef(0);
  const keysRef = useRef({ total: 0, correct: 0 });
  const secondRef = useRef({ last: 0, chars: 0, correct: 0, errors: 0 });
  const historyRef = useRef([]);
  const wordsRef = useRef(words);
  const typedRef = useRef(typed);
  const indexRef = useRef(0);
  const statusRef = useRef('idle');

  wordsRef.current = words;
  typedRef.current = typed;
  indexRef.current = wordIndex;
  statusRef.current = status;

  const restart = useCallback(() => {
    setWords(
      generateWords(
        mode === 'time' ? BATCH * 2 : wordCount,
        language,
        punctuation,
        numbers
      )
    );
    setTyped(['']);
    setWordIndex(0);
    setStatus('idle');
    setElapsed(0);
    setResult(null);
    startRef.current = 0;
    keysRef.current = { total: 0, correct: 0 };
    secondRef.current = { last: 0, chars: 0, correct: 0, errors: 0 };
    historyRef.current = [];
  }, [mode, wordCount, language, punctuation, numbers]);

  // Qualquer mudança de configuração reinicia o teste.
  useEffect(() => {
    restart();
  }, [restart]);

  const finish = useCallback(
    (seconds) => {
      if (statusRef.current === 'finished') return;
      const time = seconds > 0 ? seconds : 0.001;
      const chars = computeCharStats(
        wordsRef.current,
        typedRef.current,
        indexRef.current
      );
      const typedChars =
        chars.correct + chars.incorrect + chars.extra;
      const keys = keysRef.current;

      setResult({
        wpm: Math.round(wpmFrom(chars.correct, time)),
        raw: Math.round(wpmFrom(typedChars, time)),
        accuracy: keys.total
          ? Math.round((keys.correct / keys.total) * 1000) / 10
          : 100,
        consistency: Math.round(
          consistencyFrom(historyRef.current.map((h) => h.raw))
        ),
        time: Math.round(time * 10) / 10,
        chars,
        history: historyRef.current.slice(),
        mode,
        modeValue: mode === 'time' ? duration : wordCount,
        language,
      });
      setStatus('finished');
    },
    [mode, duration, wordCount, language]
  );

  // Cronômetro + amostragem por segundo para o gráfico.
  useEffect(() => {
    if (status !== 'running') return undefined;

    const tick = () => {
      const ms = Date.now() - startRef.current;
      setElapsed(ms);

      const sec = Math.floor(ms / 1000);
      if (sec > secondRef.current.last) {
        const bucket = secondRef.current;
        const chars = computeCharStats(
          wordsRef.current,
          typedRef.current,
          indexRef.current
        );
        while (secondRef.current.last < sec) {
          secondRef.current.last += 1;
          historyRef.current.push({
            second: secondRef.current.last,
            raw: Math.round(bucket.chars * 12),
            wpm: Math.round(wpmFrom(chars.correct, secondRef.current.last)),
            errors: bucket.errors,
          });
          bucket.chars = 0;
          bucket.correct = 0;
          bucket.errors = 0;
        }
      }

      if (mode === 'time' && ms >= duration * 1000) {
        finish(duration);
      }
    };

    const id = setInterval(tick, 50);
    return () => clearInterval(id);
  }, [status, mode, duration, finish]);

  const start = useCallback(() => {
    startRef.current = Date.now();
    secondRef.current = { last: 0, chars: 0, correct: 0, errors: 0 };
    historyRef.current = [];
    setStatus('running');
  }, []);

  const handleKey = useCallback(
    (event) => {
      const { key } = event;

      if (key === 'Tab' || key === 'Escape') {
        event.preventDefault();
        restart();
        return;
      }

      if (statusRef.current === 'finished') return;
      if (event.metaKey || event.altKey) return;
      if (event.ctrlKey && key !== 'Backspace') return;

      const currentWords = wordsRef.current;
      const index = indexRef.current;
      const input = typedRef.current[index] || '';
      const target = currentWords[index] || '';

      if (key === 'Backspace') {
        event.preventDefault();
        if (input.length > 0) {
          const next = event.ctrlKey ? '' : input.slice(0, -1);
          setTyped((prev) => {
            const copy = prev.slice();
            copy[index] = next;
            return copy;
          });
        } else if (index > 0) {
          const previous = typedRef.current[index - 1] || '';
          if (previous !== currentWords[index - 1]) {
            setWordIndex(index - 1);
            if (event.ctrlKey) {
              setTyped((prev) => {
                const copy = prev.slice();
                copy[index - 1] = '';
                return copy;
              });
            }
          }
        }
        return;
      }

      if (key === ' ') {
        event.preventDefault();
        if (input.length === 0) return; // não avança em palavra vazia

        keysRef.current.total += 1;
        keysRef.current.correct += 1;
        secondRef.current.chars += 1;

        if (mode === 'words' && index === currentWords.length - 1) {
          finish((Date.now() - startRef.current) / 1000);
          return;
        }

        setWordIndex(index + 1);
        setTyped((prev) => {
          const copy = prev.slice();
          if (copy[index + 1] === undefined) copy[index + 1] = '';
          return copy;
        });

        // No modo tempo, mantém sempre palavras sobrando à frente.
        if (mode === 'time' && index + 1 > currentWords.length - BATCH) {
          setWords((prev) =>
            prev.concat(
              generateWords(BATCH, language, punctuation, numbers, false)
            )
          );
        }
        return;
      }

      if (key.length !== 1) return;
      event.preventDefault();

      if (input.length >= target.length + EXTRA_LIMIT) return;

      if (statusRef.current === 'idle') start();

      const expected = target[input.length];
      const ok = key === expected;
      keysRef.current.total += 1;
      secondRef.current.chars += 1;
      if (ok) {
        keysRef.current.correct += 1;
        secondRef.current.correct += 1;
      } else {
        secondRef.current.errors += 1;
      }

      const nextInput = input + key;
      setTyped((prev) => {
        const copy = prev.slice();
        copy[index] = nextInput;
        return copy;
      });

      // Última palavra digitada exatamente certa encerra o teste por palavras.
      if (
        mode === 'words' &&
        index === currentWords.length - 1 &&
        nextInput === target
      ) {
        const seconds =
          (Date.now() - (startRef.current || Date.now())) / 1000;
        typedRef.current = (() => {
          const copy = typedRef.current.slice();
          copy[index] = nextInput;
          return copy;
        })();
        finish(seconds);
      }
    },
    [restart, start, finish, mode, language, punctuation, numbers]
  );

  const charStats = useMemo(
    () => computeCharStats(words, typed, wordIndex),
    [words, typed, wordIndex]
  );

  const seconds = elapsed / 1000;
  const live = {
    wpm: status === 'idle' ? 0 : Math.round(wpmFrom(charStats.correct, seconds)),
    accuracy: keysRef.current.total
      ? Math.round((keysRef.current.correct / keysRef.current.total) * 100)
      : 100,
    timeLeft: Math.max(0, Math.ceil(duration - seconds)),
    elapsed: Math.floor(seconds),
    progress: wordIndex,
  };

  return {
    words,
    typed,
    wordIndex,
    status,
    result,
    live,
    handleKey,
    restart,
  };
}
