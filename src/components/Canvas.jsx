import { useRef, useState, useLayoutEffect, useEffect } from 'react';
import { Block } from './Block';
import { ConnectionLayer } from './ConnectionLayer';

function rectsAreEqual(a, b) {
  const aKeys = Object.keys(a), bKeys = Object.keys(b);
  if (aKeys.length !== bKeys.length) return false;
  for (const key of aKeys) {
    const r1 = a[key], r2 = b[key];
    if (!r2 || r1.x !== r2.x || r1.y !== r2.y || r1.width !== r2.width || r1.height !== r2.height) return false;
  }
  return true;
}

export function Canvas({
  state, dispatch, actions,
  selectedBlockId, onSelectBlock,
  zoom,
  collapsedBlockIds, onToggleCollapse
}) {
  const containerRef = useRef(null);
  const [blockRects, setBlockRects] = useState({});
  const [connectionDrag, setConnectionDrag] = useState(null);
  // { blockId, stepId, choiceId, startX, startY, x, y } — all in LOGICAL (unscaled) coords

  useLayoutEffect(() => {
    if (!containerRef.current) return;
    const containerBox = containerRef.current.getBoundingClientRect();
    const nodes = containerRef.current.querySelectorAll('[data-block-id]');
    const next = {};
    nodes.forEach(node => {
      const id = node.getAttribute('data-block-id');
      const box = node.getBoundingClientRect();
      next[id] = {
        x: (box.left - containerBox.left) / zoom,
        y: (box.top - containerBox.top) / zoom,
        width: box.width / zoom,
        height: box.height / zoom
      };
    });
    setBlockRects(prev => (rectsAreEqual(prev, next) ? prev : next));
  });

  const findBlockAtPoint = (x, y) => {
    for (const [id, rect] of Object.entries(blockRects)) {
      if (x >= rect.x && x <= rect.x + rect.width && y >= rect.y && y <= rect.y + rect.height) {
        return id;
      }
    }
    return null;
  };

  const startConnectionDrag = (blockId, stepId, choiceId, e) => {
    e.stopPropagation();
    e.preventDefault();
    const handleBox = e.currentTarget.getBoundingClientRect();
    const containerBox = containerRef.current.getBoundingClientRect();
    const anchorX = (handleBox.left + handleBox.width / 2 - containerBox.left) / zoom;
    const anchorY = (handleBox.top + handleBox.height / 2 - containerBox.top) / zoom;
    setConnectionDrag({ blockId, stepId, choiceId, startX: anchorX, startY: anchorY, x: anchorX, y: anchorY });
  };

  useEffect(() => {
    if (!connectionDrag) return;

    function handleMove(e) {
      const containerBox = containerRef.current.getBoundingClientRect();
      setConnectionDrag(prev => prev && {
        ...prev,
        x: (e.clientX - containerBox.left) / zoom,
        y: (e.clientY - containerBox.top) / zoom
      });
    }

    function handleUp() {
      setConnectionDrag(current => {
        if (!current) return null;
        const targetId = findBlockAtPoint(current.x, current.y);
        if (targetId && state.blocks[targetId]) {
          dispatch(actions.updateChoice(current.blockId, current.stepId, current.choiceId, {
            next: state.blocks[targetId].name
          }));
        }
        return null;
      });
    }

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };
  }, [connectionDrag !== null, zoom]); // eslint-disable-line react-hooks/exhaustive-deps

  const hoveredBlockId = connectionDrag ? findBlockAtPoint(connectionDrag.x, connectionDrag.y) : null;

  return (
    <div
      ref={containerRef}
      className="canvas"
      onPointerDown={(e) => { if (e.target === containerRef.current) onSelectBlock(null); }}
      style={{ position: 'relative', width: '100%', height: '100%', overflow: 'auto' }}
    >
      <div className="canvas-zoom-layer" style={{ transform: `scale(${zoom})`, transformOrigin: '0 0', position: 'relative' }}>
        <ConnectionLayer state={state} blockRects={blockRects} draftConnection={connectionDrag} />

        {state.blockOrder.map(id => (
          <Block
            key={id}
            block={state.blocks[id]}
            state={state}
            dispatch={dispatch}
            actions={actions}
            selected={id === selectedBlockId}
            onSelect={() => onSelectBlock(id)}
            zoom={zoom}
            collapsed={collapsedBlockIds.has(id)}
            onToggleCollapse={() => onToggleCollapse(id)}
            isDropTarget={id === hoveredBlockId}
            onStartConnectionDrag={startConnectionDrag}
          />
        ))}
      </div>
    </div>
  );
}