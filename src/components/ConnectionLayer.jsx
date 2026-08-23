export function ConnectionLayer({ state, blockRects, draftConnection }) {
  const connections = [];

  for (const block of Object.values(state.blocks)) {
    for (const step of block.steps) {
      for (const choice of step.choices) {
        if (!choice.next) continue;
        const targetBlock = Object.values(state.blocks).find(b => b.name === choice.next);
        if (!targetBlock) continue;
        const fromRect = blockRects[block.id];
        const toRect = blockRects[targetBlock.id];
        if (!fromRect || !toRect) continue;
        connections.push({ id: choice.id, from: fromRect, to: toRect, label: choice.label });
      }
    }
  }

  return (
    <svg
      style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none', overflow: 'visible' }}
    >
      <defs>
        <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
          <polygon points="0 0, 10 3.5, 0 7" fill="var(--accent, #e8b04c)" />
        </marker>
      </defs>

      {connections.map(conn => <Connection key={conn.id} {...conn} />)}

      {draftConnection && (
        <line
          x1={draftConnection.startX}
          y1={draftConnection.startY}
          x2={draftConnection.x}
          y2={draftConnection.y}
          stroke="var(--accent, #e8b04c)"
          strokeWidth={2}
          strokeDasharray="6 4"
        />
      )}
    </svg>
  );
}

function Connection({ from, to, label }) {
  const x1 = from.x + from.width;
  const y1 = from.y + from.height / 2;
  const x2 = to.x;
  const y2 = to.y + to.height / 2;
  const dx = Math.abs(x2 - x1) * 0.5;
  const path = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
  const midX = (x1 + x2) / 2;
  const midY = (y1 + y2) / 2;

  return (
    <g>
      <path d={path} fill="none" stroke="var(--accent, #e8b04c)" strokeWidth={2} markerEnd="url(#arrowhead)" />
      {label && <text x={midX} y={midY - 6} textAnchor="middle" fontSize="12" fill="var(--accent, #e8b04c)">{label}</text>}
    </g>
  );
}