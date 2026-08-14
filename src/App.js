import React, { useCallback, useEffect, useRef, useState } from 'react';
import './App.css';
import useTypingTest from './hooks/useTypingTest';
import WordsArea from './components/WordsArea';
import ConfigBar from './components/ConfigBar';
import Results from './components/Results';
import THEMES, { applyTheme } from './data/themes';

const CONFIG_KEY = 'typer:config';
const BESTS_KEY = 'typer:bests';
const THEME_KEY = 'typer:theme';

const DEFAULT_CONFIG = {
  mode: 'time',
  duration: 30,
  wordCount: 25,
  language: 'portuguese',
  punctuation: false,
  numbers: false,
};

function load(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? { ...fallback, ...JSON.parse(raw) } : fallback;
  } catch (e) {
    return fallback;
  }
}

function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    /* armazenamento indisponível — segue sem persistir */
  }
}

function bestKey(config) {
  return [
    config.mode,
    config.mode === 'time' ? config.duration : config.wordCount,
    config.language,
    config.punctuation ? 'p' : '-',
    config.numbers ? 'n' : '-',
  ].join('|');
}

export default function App() {
  const [config, setConfig] = useState(() => load(CONFIG_KEY, DEFAULT_CONFIG));
  const [theme, setTheme] = useState(
    () => localStorage.getItem(THEME_KEY) || 'serika'
  );
  const [bests, setBests] = useState(() => load(BESTS_KEY, {}));
  const [focused, setFocused] = useState(true);
  const [isRecord, setIsRecord] = useState(false);

  const inputRef = useRef(null);
  const handledResult = useRef(null);
  const blurTimer = useRef(null);

  const { words, typed, wordIndex, status, result, live, handleKey, restart } =
    useTypingTest(config);

  useEffect(() => applyTheme(theme), [theme]);
  useEffect(() => save(CONFIG_KEY, config), [config]);

  const focusInput = useCallback(() => {
    if (inputRef.current) inputRef.current.focus();
    clearTimeout(blurTimer.current);
    setFocused(true);
  }, []);

  useEffect(() => {
    focusInput();
  }, [focusInput]);

  // Registra recorde pessoal quando o teste termina.
  useEffect(() => {
    if (!result || handledResult.current === result) return;
    handledResult.current = result;
    const key = bestKey(config);
    const previous = bests[key] || 0;
    if (result.wpm > previous) {
      const next = { ...bests, [key]: result.wpm };
      setBests(next);
      save(BESTS_KEY, next);
      setIsRecord(previous > 0);
    } else {
      setIsRecord(false);
    }
  }, [result, config, bests]);

  const onKeyDown = (event) => {
    handleKey(event);
    if (event.key !== 'Tab' && event.key !== 'Escape') focusInput();
  };

  // Teclas fora do input trazem o foco de volta (menos atalhos do navegador).
  useEffect(() => {
    const onWindowKey = (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (document.activeElement === inputRef.current) return;
      if (event.key === 'Tab' || event.key === 'Escape' || event.key.length === 1) {
        focusInput();
      }
    };
    window.addEventListener('keydown', onWindowKey);
    return () => window.removeEventListener('keydown', onWindowKey);
  }, [focusInput]);

  const handleBlur = () => {
    blurTimer.current = setTimeout(() => setFocused(false), 400);
  };

  const running = status === 'running';
  const finished = status === 'finished';
  const currentBest = bests[bestKey(config)] || 0;

  return (
    <div className="app">
      <header className="topbar">
        <div className="logo" onClick={restart} role="presentation">
          <span className="logo-icon">⌨</span>
          <span className="logo-text">
            digita<span className="accent">.dev</span>
          </span>
        </div>
        <div className="topbar-right">
          <span className="pb">
            recorde: <strong>{currentBest ? `${currentBest} wpm` : '—'}</strong>
          </span>
          <select
            className="theme-select"
            value={theme}
            onChange={(e) => {
              setTheme(e.target.value);
              localStorage.setItem(THEME_KEY, e.target.value);
              focusInput();
            }}
          >
            {Object.entries(THEMES).map(([key, t]) => (
              <option value={key} key={key}>
                {t.label}
              </option>
            ))}
          </select>
        </div>
      </header>

      <main className="main">
        {finished ? (
          <Results
            result={result}
            best={currentBest}
            isRecord={isRecord}
            onRestart={restart}
          />
        ) : (
          <>
            <ConfigBar config={config} onChange={setConfig} hidden={running} />

            <div className="typing-block">
              <div className={`live-stat${running ? ' visible' : ''}`}>
                {config.mode === 'time'
                  ? live.timeLeft
                  : `${Math.min(live.progress, config.wordCount)}/${config.wordCount}`}
              </div>

              <div
                className="typing-zone"
                onClick={focusInput}
                role="presentation"
              >
                <WordsArea
                  words={words}
                  typed={typed}
                  wordIndex={wordIndex}
                  status={status}
                  blurred={!focused}
                />
                {!focused && (
                  <div className="focus-overlay">
                    clique aqui ou aperte qualquer tecla para focar
                  </div>
                )}
                <input
                  ref={inputRef}
                  className="hidden-input"
                  onKeyDown={onKeyDown}
                  onBlur={handleBlur}
                  onFocus={() => setFocused(true)}
                  value=""
                  onChange={() => {}}
                  autoComplete="off"
                  autoCapitalize="off"
                  autoCorrect="off"
                  spellCheck="false"
                  aria-label="área de digitação"
                />
              </div>

              <div className="under-bar">
                <button type="button" className="icon-btn" onClick={restart}>
                  ↻
                </button>
                <span className="live-inline">
                  {running && (
                    <>
                      <span>{live.wpm} wpm</span>
                      <span>{live.accuracy}% acc</span>
                    </>
                  )}
                </span>
              </div>
            </div>
          </>
        )}
      </main>

      <footer className="footer">
        <span>
          <kbd>Tab</kbd> / <kbd>Esc</kbd> — reiniciar
        </span>
        <span>
          <kbd>Ctrl</kbd> + <kbd>Backspace</kbd> — apagar palavra
        </span>
      </footer>
    </div>
  );
}
