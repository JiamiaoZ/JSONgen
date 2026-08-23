import { useRef, useState } from 'react';
import { Step } from './Step';

export function Block({
  block, state, dispatch, actions,
  selected, onSelect, zoom,
  collapsed, onToggleCollapse,
  isDropTarget,
  onStartConnectionDrag
}) {
  const [dragging, setDragging] = useState(false);
  const dragStart = useRef({ clientX: 0, clientY: 0, blockX: 0, blockY: 0 });
  const [isRenaming, setIsRenaming] = useState(false);
  const [nameDraft, setNameDraft] = useState(block.name);

  const NON_DRAG_SELECTOR = 'button, input, select, textarea, .connection-handle, .step-header, .block-name';

  const handlePointerDown = (e) => {
    if (e.target.closest(NON_DRAG_SELECTOR)) return;
    onSelect();
    setDragging(true);
    dragStart.current = { clientX: e.clientX, clientY: e.clientY, blockX: block.position.x, blockY: block.position.y };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e) => {
    if (!dragging) return;
    const dx = (e.clientX - dragStart.current.clientX) / zoom;
    const dy = (e.clientY - dragStart.current.clientY) / zoom;
    dispatch(actions.moveBlock(block.id, { x: dragStart.current.blockX + dx, y: dragStart.current.blockY + dy }));
  };

  const handlePointerUp = (e) => {
    setDragging(false);
    e.currentTarget.releasePointerCapture(e.pointerId);
  };

  const startRename = () => { setNameDraft(block.name); setIsRenaming(true); };
  const commitRename = () => {
    const trimmed = nameDraft.trim();
    if (trimmed) dispatch(actions.renameBlock(block.id, trimmed));
    setIsRenaming(false);
  };

  return (
    <div
      data-block-id={block.id}
      className={`block ${selected ? 'block--selected' : ''} ${isDropTarget ? 'block--drop-target' : ''}`}
      style={{ position: 'absolute', left: block.position.x, top: block.position.y }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
    >
      <div className="block-header">
        <button
          className="block-collapse-toggle"
          onClick={(e) => { e.stopPropagation(); onToggleCollapse(); }}
          title={collapsed ? 'Expand' : 'Collapse'}
        >
          {collapsed ? '▸' : '▾'}
        </button>

        {isRenaming ? (
          <input
            className="block-rename-input"
            autoFocus
            value={nameDraft}
            onChange={(e) => setNameDraft(e.target.value)}
            onBlur={commitRename}
            onKeyDown={(e) => {
              if (e.key === 'Enter') commitRename();
              if (e.key === 'Escape') setIsRenaming(false);
            }}
          />
        ) : (
          <span className="block-name" onClick={() => { onSelect(); startRename(); }}>
            {block.name}
          </span>
        )}

        <div className="block-header-actions">
          <button onClick={() => dispatch(actions.duplicateBlock(block.id))} title="Duplicate">⧉</button>
          <button onClick={() => dispatch(actions.deleteBlock(block.id))} title="Delete">×</button>
        </div>
      </div>

      {!collapsed && (
        <div className="block-body">
          {block.steps.map((step, index) => (
            <Step
              key={step.id}
              blockId={block.id}
              step={step}
              index={index}
              state={state}
              dispatch={dispatch}
              actions={actions}
              onStartConnectionDrag={onStartConnectionDrag}
            />
          ))}
          <button className="add-step-btn" onClick={() => dispatch(actions.addStep(block.id))}>+ Add step</button>
        </div>
      )}
    </div>
  );
}