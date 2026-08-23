// components/Step.jsx — updated
import { useState } from 'react';
import { ChoiceEditor } from './ChoiceEditor';
import { colorForTag } from '../utils/tagColor';

export function Step({ blockId, step, index, state, dispatch, actions, onStartConnectionDrag }) {  const [isDragOver, setIsDragOver] = useState(false);
  const [fieldsCollapsed, setFieldsCollapsed] = useState(false);
  const [choicesCollapsed, setChoicesCollapsed] = useState(false);

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);

    const stepIndexData = e.dataTransfer.getData('application/step-index');
    if (stepIndexData !== '') {
      const fromIndex = parseInt(stepIndexData, 10);
      if (fromIndex !== index) {
        dispatch(actions.reorderSteps(blockId, fromIndex, index));
      }
      return;
    }

    const tagId = e.dataTransfer.getData('application/tag-id');
    if (!tagId) return;
    const alreadyAttached = step.fields.some(f => f.tagId === tagId);
    if (alreadyAttached) return;
    dispatch(actions.setField(blockId, step.id, tagId, ''));
  };

  const fieldSummary = step.fields
    .map(f => state.tags[f.tagId]?.name)
    .filter(Boolean)
    .join(', ');

  return (
    <div
      className={`step ${isDragOver ? 'step--drag-over' : ''}`}
      onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
      onDragLeave={() => setIsDragOver(false)}
      onDrop={handleDrop}
    >
      <div
        className="step-header"
        draggable
        onDragStart={(e) => {
          e.dataTransfer.setData('application/step-index', String(index));
          e.dataTransfer.effectAllowed = 'move';
        }}
      >
        <span className="step-drag-handle">⠿</span>
        <span className="step-index">Step {index + 1}</span>
        <button onClick={() => dispatch(actions.deleteStep(blockId, step.id))}>×</button>
      </div>

      {step.fields.length === 0 && step.choices.length === 0 && (
        <div className="step-empty-hint">Drag a tag here</div>
      )}

      {step.fields.length > 0 && (
        <div className="step-section">
          <button className="collapse-toggle" onClick={() => setFieldsCollapsed(c => !c)}>
            {fieldsCollapsed ? `▸ Fields (${fieldSummary})` : '▾ Fields'}
          </button>
          {!fieldsCollapsed && step.fields.map(field => {
            const tag = state.tags[field.tagId];
            if (!tag) return null;
            return (
              <div key={field.tagId} className="field-row" style={{ '--tag-color': colorForTag(field.tagId) }}>
                <span className="field-tag-dot" />
                <label>{tag.name}</label>
                <input
                  value={field.value}
                  onChange={(e) => dispatch(actions.setField(blockId, step.id, field.tagId, e.target.value))}
                />
                <button onClick={() => dispatch(actions.removeField(blockId, step.id, field.tagId))}>×</button>
              </div>
            );
          })}
        </div>
      )}

      {step.choices.length > 0 && (
        <div className="step-section">
          <button className="collapse-toggle" onClick={() => setChoicesCollapsed(c => !c)}>
            {choicesCollapsed ? `▸ Choices (${step.choices.length})` : '▾ Choices'}
          </button>
          {!choicesCollapsed && (
            <ChoiceEditor
              blockId={blockId}
              step={step}
              state={state}
              dispatch={dispatch}
              actions={actions}
              onStartConnectionDrag={onStartConnectionDrag}
            />)}
        </div>
      )}

      {step.choices.length === 0 && (
        <ChoiceEditor
          blockId={blockId}
          step={step}
          state={state}
          dispatch={dispatch}
          actions={actions}
          onStartConnectionDrag={onStartConnectionDrag}
        /> )}
    </div>
  );
}