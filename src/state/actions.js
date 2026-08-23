import { nanoid } from 'nanoid';

export const addBlock = (name, position) => ({
  type: 'ADD_BLOCK',
  payload: { id: nanoid(), name, position }
});

export const moveBlock = (blockId, position) => ({
  type: 'MOVE_BLOCK',
  payload: { blockId, position }
});

export const deleteBlock = (blockId) => ({
  type: 'DELETE_BLOCK',
  payload: { blockId }
});

export const renameBlock = (blockId, name) => ({
  type: 'RENAME_BLOCK',
  payload: { blockId, name }
})

export const addTag = (name) => ({
  type: 'ADD_TAG',
  payload: { id: nanoid(), name }
});

export const renameTag = (tagId, name) => ({
  type: 'RENAME_TAG',
  payload: { tagId, name }
});

export const deleteTag = (tagId) => ({ 
  type: 'DELETE_TAG', 
  payload: { tagId }
});

export const addStep = (blockId) => ({
  type: 'ADD_STEP',
  payload: { blockId, stepId: nanoid() }
});

export const deleteStep = (blockId, stepId) => ({
  type: 'DELETE_STEP',
  payload: { blockId, stepId }
});

export const setField = (blockId, stepId, tagId, value) => ({
  type: 'SET_FIELD',
  payload: { blockId, stepId, tagId, value }
});

export const removeField = (blockId, stepId, tagId) => ({
  type: 'REMOVE_FIELD',
  payload: { blockId, stepId, tagId }
});

export const addChoice = (blockId, stepId) => ({
  type: 'ADD_CHOICE',
  payload: { blockId, stepId, choiceId: nanoid() }
});

export const updateChoice = (blockId, stepId, choiceId, updates) => ({
  type: 'UPDATE_CHOICE',
  payload: { blockId, stepId, choiceId, updates } // updates = {label?, next?, server_trigger_id?}
});

export const deleteChoice = (blockId, stepId, choiceId) => ({
  type: 'DELETE_CHOICE',
  payload: { blockId, stepId, choiceId }
});

export const duplicateBlock = (blockId) => ({
  type: 'DUPLICATE_BLOCK',
  payload: { blockId, newBlockId: nanoid() }
});

export const reorderSteps = (blockId, fromIndex, toIndex) => ({
  type: 'REORDER_STEPS',
  payload: { blockId, fromIndex, toIndex }
});