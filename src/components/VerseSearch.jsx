import { useRef, useState } from 'react';
import VerseDialog from './VerseDialog.jsx';
import VerseIcon from './VerseIcon.jsx';
import { searchWorlds } from '../app/worldSearch.js';

export default function VerseSearch({ onClose, onSelect }) {
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);
  const listRef = useRef(null);
  const results = searchWorlds(query);

  function focusResult(index) {
    listRef.current?.querySelectorAll('button')[index]?.focus();
  }

  function handleInputKey(event) {
    if (event.key === 'ArrowDown' && results.length) {
      event.preventDefault();
      focusResult(0);
    } else if (event.key === 'Enter' && results.length) {
      event.preventDefault();
      onSelect(results[0].id);
    }
  }

  function handleResultKey(event, index) {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      focusResult((index + 1) % results.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (index === 0) inputRef.current?.focus();
      else focusResult(index - 1);
    }
  }

  return <VerseDialog title="Search IdleVerse" description="Find a world by name, interest or activity. Planned activities lead to their world page." onClose={onClose}>
    <label className="iv-search-field">
      <VerseIcon name="search" size={21} />
      <input ref={inputRef} data-iv-initial-focus aria-label="Search worlds" placeholder="Try Sudoku, coloring or games…" value={query} onChange={event => setQuery(event.target.value)} onKeyDown={handleInputKey} autoComplete="off" />
    </label>
    <p className="iv-search-count" role="status">{results.length} {results.length === 1 ? 'destination' : 'destinations'}</p>
    {results.length ? <ul ref={listRef} className="iv-search-results" aria-label="Search results">
      {results.map((route, index) => <li key={route.id}><button type="button" className={`iv-search-result ${route.color ? `iv-${route.color}` : ''}`} onClick={() => onSelect(route.id)} onKeyDown={event => handleResultKey(event, index)}>
        <span className="iv-search-result-icon"><VerseIcon name={route.icon} size={20} /></span>
        <span className="iv-search-result-copy"><strong>{route.name}</strong><small>{route.kind === 'overview' ? 'Home · Overview' : `${route.category} · World page`}</small></span>
        <VerseIcon name="arrow" size={16} />
      </button></li>)}
    </ul> : <div className="iv-search-empty"><VerseIcon name="orbit" size={32} /><strong>No worlds found</strong><p>Try a different word, such as art, puzzles or science.</p></div>}
    <p className="iv-search-hints"><kbd>↑</kbd> <kbd>↓</kbd> Navigate <kbd>↵</kbd> Open <kbd>Esc</kbd> Close</p>
  </VerseDialog>;
}
