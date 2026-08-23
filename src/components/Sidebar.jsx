// components/Sidebar.jsx
import { useState } from 'react';
import { colorForTag } from '../utils/tagColor';

export function Sidebar({ state, dispatch, actions }) {
  const [newTagName, setNewTagName] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editValue, setEditValue] = useState('');

  const tags = Object.values(state.tags);

  const handleCreate = () => {
    const name = newTagName.trim();
    if (!name) return;
    if (tags.some(t => t.name === name)) { setNewTagName(''); return; }
    dispatch(actions.addTag(name));
    setNewTagName('');
  };

  const startEdit = (tag) => { setEditingId(tag.id); setEditValue(tag.name); };
  const commitEdit = (tagId) => {
    const name = editValue.trim();
    if (name) dispatch(actions.renameTag(tagId, name));
    setEditingId(null);
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h2>Tags</h2>
        <p className="sidebar-subtitle">Drag onto a step to attach</p>
      </div>

      <ul className="tag-list">
        {tags.map(tag => (
          <li
            key={tag.id}
            className="tag-chip"
            style={{ '--tag-color': colorForTag(tag.id) }}
            draggable
            onDragStart={(e) => e.dataTransfer.setData('application/tag-id', tag.id)}
          >
            <span className="tag-dot" />
            {editingId === tag.id ? (
              <input
                className="tag-edit-input"
                autoFocus
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                onBlur={() => commitEdit(tag.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') commitEdit(tag.id);
                  if (e.key === 'Escape') setEditingId(null);
                }}
              />
            ) : (
              <span className="tag-name" onDoubleClick={() => startEdit(tag)}>
                {tag.name}
              </span>
            )}
            <button
              className="tag-delete"
              onClick={() => dispatch(actions.deleteTag(tag.id))}
              aria-label={`Delete tag ${tag.name}`}
            >
              ×
            </button>
          </li>
        ))}
        {tags.length === 0 && (
          <li className="tag-empty-hint">No tags yet — add one below</li>
        )}
      </ul>

      <div className="tag-create">
        <input
          value={newTagName}
          onChange={(e) => setNewTagName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
          placeholder="New tag name"
        />
        <button onClick={handleCreate}>Add</button>
      </div>
    </aside>
  );
}