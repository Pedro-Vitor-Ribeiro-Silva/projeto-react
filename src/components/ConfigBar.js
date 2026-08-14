import React from 'react';
import { LANGUAGES } from '../data/words';

const TIMES = [15, 30, 60, 120];
const COUNTS = [10, 25, 50, 100];

export default function ConfigBar({ config, onChange, hidden }) {
  const set = (patch) => onChange({ ...config, ...patch });

  return (
    <div className={`config-bar${hidden ? ' hidden' : ''}`}>
      <div className="group">
        <button
          type="button"
          className={config.punctuation ? 'on' : ''}
          onClick={() => set({ punctuation: !config.punctuation })}
        >
          @ pontuação
        </button>
        <button
          type="button"
          className={config.numbers ? 'on' : ''}
          onClick={() => set({ numbers: !config.numbers })}
        >
          # números
        </button>
      </div>

      <span className="divider" />

      <div className="group">
        <button
          type="button"
          className={config.mode === 'time' ? 'on' : ''}
          onClick={() => set({ mode: 'time' })}
        >
          tempo
        </button>
        <button
          type="button"
          className={config.mode === 'words' ? 'on' : ''}
          onClick={() => set({ mode: 'words' })}
        >
          palavras
        </button>
      </div>

      <span className="divider" />

      <div className="group">
        {(config.mode === 'time' ? TIMES : COUNTS).map((value) => {
          const active =
            config.mode === 'time'
              ? config.duration === value
              : config.wordCount === value;
          return (
            <button
              type="button"
              key={value}
              className={active ? 'on' : ''}
              onClick={() =>
                set(
                  config.mode === 'time'
                    ? { duration: value }
                    : { wordCount: value }
                )
              }
            >
              {value}
            </button>
          );
        })}
      </div>

      <span className="divider" />

      <div className="group">
        {Object.entries(LANGUAGES).map(([key, lang]) => (
          <button
            type="button"
            key={key}
            className={config.language === key ? 'on' : ''}
            onClick={() => set({ language: key })}
          >
            {lang.label}
          </button>
        ))}
      </div>
    </div>
  );
}
