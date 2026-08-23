export function ChoiceEditor({ blockId, step, state, dispatch, actions, onStartConnectionDrag }) {
  const blockNames = Object.values(state.blocks).map(b => b.name);

  return (
    <div className="choice-editor">
      {step.choices.map(choice => (
        <div key={choice.id} className="choice-row">
          <input
            placeholder="Label"
            value={choice.label}
            onChange={(e) => dispatch(actions.updateChoice(blockId, step.id, choice.id, { label: e.target.value }))}
          />
          <select
            value={choice.next || ''}
            onChange={(e) => dispatch(actions.updateChoice(blockId, step.id, choice.id, { next: e.target.value }))}
          >
            <option value="" disabled>Link to block…</option>
            {blockNames.map(name => <option key={name} value={name}>{name}</option>)}
          </select>
          <input
            placeholder="server_trigger_id (optional)"
            value={choice.server_trigger_id || ''}
            onChange={(e) => dispatch(actions.updateChoice(blockId, step.id, choice.id, { server_trigger_id: e.target.value || null }))}
          />
          <div
            className={`connection-handle ${choice.next ? 'connection-handle--linked' : ''}`}
            title="Drag to a block to link"
            onPointerDown={(e) => onStartConnectionDrag(blockId, step.id, choice.id, e)}
          />
          <button onClick={() => dispatch(actions.deleteChoice(blockId, step.id, choice.id))}>×</button>
        </div>
      ))}
      <button onClick={() => dispatch(actions.addChoice(blockId, step.id))}>+ Add choice</button>
    </div>
  );
}