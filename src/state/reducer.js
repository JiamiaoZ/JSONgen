import { nanoid } from 'nanoid';

export function graphReducer(state, action) {
  switch (action.type) {
    case 'ADD_BLOCK': {
      const { id, name, position } = action.payload;
      return {
        ...state,
        blocks: {
          ...state.blocks,
          [id]: { id, name, position, steps: [] }
        },
        blockOrder: [...state.blockOrder, id]
      };
    }

    case 'MOVE_BLOCK': {
      const { blockId, position } = action.payload;
      return {
        ...state,
        blocks: {
          ...state.blocks,
          [blockId]: { ...state.blocks[blockId], position }
        }
      };
    }

  case 'DELETE_BLOCK': {
    const { blockId } = action.payload;
    console.log('deleting', blockId, 'current blocks:', Object.keys(state.blocks));
    const { [blockId]: _, ...rest } = state.blocks;
    return {
      ...state,
      blocks: rest,
      blockOrder: state.blockOrder.filter(id => id !== blockId)
    };
  }

    case 'RENAME_BLOCK': {
      const { blockId } = action.payload;
      return {
        ...state,
        blocks: {
          ...state.blocks,
          [blockId]: { ...state.blocks[blockId], name: action.payload.name }
        }
      }
    }

    case 'DUPLICATE_BLOCK': {
      const { blockId, newBlockId } = action.payload;
      const original = state.blocks[blockId];
      if (!original) return state;

      const newSteps = original.steps.map(step => ({
        id: nanoid(),
        fields: step.fields.map(f => ({ ...f })),
        choices: step.choices.map(c => ({ ...c, id: nanoid() }))
      }));

      const newBlock = {
        id: newBlockId,
        name: `${original.name}_copy`,
        position: { x: original.position.x + 30, y: original.position.y + 30 },
        steps: newSteps
      };

      return {
        ...state,
        blocks: { ...state.blocks, [newBlockId]: newBlock },
        blockOrder: [...state.blockOrder, newBlockId]
      };
    }

    case 'ADD_TAG': {
      const { id, name } = action.payload;
      return { ...state, tags: { ...state.tags, [id]: { id, name } } };
    }

    case 'RENAME_TAG': {
      const { tagId, name } = action.payload;
      return {
        ...state,
        tags: { ...state.tags, [tagId]: { ...state.tags[tagId], name } }
      };
    }

    case 'DELETE_TAG': {
      const { tagId } = action.payload;
      const { [tagId]: _, ...restTags } = state.tags;
      // cascade: strip this tag from any field that references it, across all blocks/steps
      const blocks = Object.fromEntries(
        Object.entries(state.blocks).map(([blockId, block]) => [
          blockId,
          {
            ...block,
            steps: block.steps.map(step => ({
              ...step,
              fields: step.fields.filter(f => f.tagId !== tagId)
            }))
          }
        ])
      );
      return { ...state, tags: restTags, blocks };
    }

    case 'ADD_STEP': {
      const { blockId, stepId } = action.payload;
      const block = state.blocks[blockId];
      const newStep = { id: stepId, fields: [], choices: [] };
      return {
        ...state,
        blocks: {
          ...state.blocks,
          [blockId]: { ...block, steps: [...block.steps, newStep] }
        }
      };
    }

    case 'DELETE_STEP': {
      const { blockId, stepId } = action.payload;
      const block = state.blocks[blockId];
      return {
        ...state,
        blocks: {
          ...state.blocks,
          [blockId]: {
            ...block,
            steps: block.steps.filter(s => s.id !== stepId)
          }
        }
      };
    }

    case 'REORDER_STEPS': {
      const { blockId, fromIndex, toIndex } = action.payload;
      const block = state.blocks[blockId];
      const steps = [...block.steps];
      const [moved] = steps.splice(fromIndex, 1);
      steps.splice(toIndex, 0, moved);
      return { ...state, blocks: { ...state.blocks, [blockId]: { ...block, steps } } };
    }

    case 'SET_FIELD': {
      const { blockId, stepId, tagId, value } = action.payload;
      return updateStep(state, blockId, stepId, (step) => {
        const exists = step.fields.some(f => f.tagId === tagId);
        const fields = exists
          ? step.fields.map(f => f.tagId === tagId ? { ...f, value } : f)
          : [...step.fields, { tagId, value }];
        return { ...step, fields };
      });
    }

    case 'REMOVE_FIELD': {
      const { blockId, stepId, tagId } = action.payload;
      return updateStep(state, blockId, stepId, (step) => ({
        ...step,
        fields: step.fields.filter(f => f.tagId !== tagId)
      }));
    }

    case 'ADD_CHOICE': {
      const { blockId, stepId, choiceId } = action.payload;
      return updateStep(state, blockId, stepId, (step) => ({
        ...step,
        choices: [...step.choices, { id: choiceId, label: '', next: null, server_trigger_id: null }]
      }));
    }

    case 'UPDATE_CHOICE': {
      const { blockId, stepId, choiceId, updates } = action.payload;
      return updateStep(state, blockId, stepId, (step) => ({
        ...step,
        choices: step.choices.map(c => c.id === choiceId ? { ...c, ...updates } : c)
      }));
    }

    case 'DELETE_CHOICE': {
      const { blockId, stepId, choiceId } = action.payload;
      return updateStep(state, blockId, stepId, (step) => ({
        ...step,
        choices: step.choices.filter(c => c.id !== choiceId)
      }));
    }

    default:
      return state;
  }
}

// small helper to avoid repeating the "find block, find step, replace" dance
function updateStep(state, blockId, stepId, updater) {
  const block = state.blocks[blockId];
  return {
    ...state,
    blocks: {
      ...state.blocks,
      [blockId]: {
        ...block,
        steps: block.steps.map(s => s.id === stepId ? updater(s) : s)
      }
    }
  };
}