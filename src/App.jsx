import { useReducer, useEffect, useState, useCallback } from 'react';
import { undoableReducer } from './state/undoable';
import { graphReducer} from './state/reducer';
import { initialState } from './state/state';
import * as actions from './state/actions';
import { stateToJSON } from './utils/export';
import { loadState, saveState } from './utils/persistence';
import { Sidebar } from './components/Sidebar';
import { Canvas } from './components/Canvas';

const wrappedReducer = undoableReducer(graphReducer);

export default function App() {
  const [history, dispatch] = useReducer(wrappedReducer, undefined, () => {
    const saved = loadState();
    return { past: [], present: saved || initialState, future: [] };
  });
  const state = history.present;

  const [selectedBlockId, setSelectedBlockId] = useState(null);
  const [copyLabel, setCopyLabel] = useState('Copy JSON');
  const [zoom, setZoom] = useState(1);

  const [collapsedBlockIds, setCollapsedBlockIds] = useState(() => new Set());

  const toggleCollapse = useCallback((blockId) => {
    setCollapsedBlockIds(prev => {
      const next = new Set(prev);
      if (next.has(blockId)) next.delete(blockId); else next.add(blockId);
      return next;
    });
  }, []);

  // persist on every change to present
  useEffect(() => {
    saveState(state);
  }, [state]);

  // keyboard shortcuts
  useEffect(() => {
    function handleKeyDown(e) {
      const target = e.target;
      const isTyping = ['INPUT', 'TEXTAREA'].includes(target.tagName) || target.isContentEditable;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        e.preventDefault();
        dispatch({ type: 'UNDO' });
        return;
      }
      if ((e.metaKey || e.ctrlKey) && (e.key.toLowerCase() === 'y' || (e.shiftKey && e.key.toLowerCase() === 'z'))) {
        e.preventDefault();
        dispatch({ type: 'REDO' });
        return;
      }

      if (isTyping) return; // don't hijack backspace/delete while editing text

      if ((e.key === 'Backspace' || e.key === 'Delete') && selectedBlockId) {
        e.preventDefault();
        dispatch(actions.deleteBlock(selectedBlockId));
        setSelectedBlockId(null);
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'd' && selectedBlockId) {
        e.preventDefault();
        dispatch(actions.duplicateBlock(selectedBlockId));
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedBlockId]);

  const handleCopyJSON = useCallback(async () => {
    const json = JSON.stringify(stateToJSON(state), null, 2);
    try {
      await navigator.clipboard.writeText(json);
      setCopyLabel('Copied!');
      setTimeout(() => setCopyLabel('Copy JSON'), 1500);
    } catch {
      setCopyLabel('Copy failed');
      setTimeout(() => setCopyLabel('Copy JSON'), 1500);
    }
  }, [state]);

  return (
    <div className="app-shell">
      <Sidebar state={state} dispatch={dispatch} actions={actions} />

      <main className="main-panel">
        <div className="toolbar">
          <button onClick={() => dispatch(actions.addBlock('new_block', { x: 60, y: 60 }))}>
            + Add block
          </button>
          <button onClick={() => dispatch({ type: 'UNDO' })} disabled={history.past.length === 0}>
            ↺ Undo
          </button>
          <button onClick={() => dispatch({ type: 'REDO' })} disabled={history.future.length === 0}>
            ↻ Redo
          </button>
          <div className="zoom-controls">
            <button onClick={() => setZoom(z => Math.max(0.3, +(z - 0.1).toFixed(2)))}>−</button>
            <span className="zoom-level">{Math.round(zoom * 100)}%</span>
            <button onClick={() => setZoom(z => Math.min(2, +(z + 0.1).toFixed(2)))}>+</button>
            <button onClick={() => setZoom(1)}>Reset</button>
          </div>
        </div>
        <Canvas
          state={state}
          dispatch={dispatch}
          actions={actions}
          selectedBlockId={selectedBlockId}
          onSelectBlock={setSelectedBlockId}
          zoom={zoom}
          collapsedBlockIds={collapsedBlockIds}
          onToggleCollapse={toggleCollapse}
        />
      </main>

      <details className="json-drawer">
        <summary>
          JSON output
          <button className="copy-json-btn" onClick={(e) => { e.preventDefault(); handleCopyJSON(); }}>
            {copyLabel}
          </button>
        </summary>
        <pre>{JSON.stringify(stateToJSON(state), null, 2)}</pre>
      </details>
    </div>
  );
}