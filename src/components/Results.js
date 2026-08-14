import React from 'react';
import Chart from './Chart';
import { LANGUAGES } from '../data/words';

export default function Results({ result, best, isRecord, onRestart }) {
  const { chars } = result;

  return (
    <div className="results">
      <div className="results-top">
        <div className="big-stats">
          <div className="big">
            <span className="label">wpm</span>
            <span className="value">{result.wpm}</span>
            {isRecord && <span className="record">novo recorde!</span>}
          </div>
          <div className="big">
            <span className="label">precisão</span>
            <span className="value">{result.accuracy}%</span>
          </div>
        </div>
        <Chart history={result.history} />
      </div>

      <div className="small-stats">
        <div>
          <span className="label">teste</span>
          <span className="value small">
            {result.mode === 'time' ? `${result.modeValue}s` : `${result.modeValue} palavras`}
            <br />
            {(LANGUAGES[result.language] || {}).label}
          </span>
        </div>
        <div>
          <span className="label">raw</span>
          <span className="value small">{result.raw}</span>
        </div>
        <div>
          <span className="label">caracteres</span>
          <span className="value small">
            {chars.correct}/{chars.incorrect}/{chars.extra}/{chars.missed}
          </span>
        </div>
        <div>
          <span className="label">consistência</span>
          <span className="value small">{result.consistency}%</span>
        </div>
        <div>
          <span className="label">tempo</span>
          <span className="value small">{result.time}s</span>
        </div>
        <div>
          <span className="label">recorde</span>
          <span className="value small">{best ? `${best} wpm` : '—'}</span>
        </div>
      </div>

      <div className="results-actions">
        <button type="button" className="icon-btn" onClick={onRestart}>
          ↻ próximo teste
        </button>
        <span className="hint">
          <kbd>Tab</kbd> ou <kbd>Esc</kbd> para reiniciar
        </span>
      </div>
    </div>
  );
}
