// state/undoable.js
export function undoableReducer(graphReducer) {
  let dragBlockId = null; // tracks whether we're mid-drag, and for which block

  return function (history, action) {
    const { past, present, future } = history;

    if (action.type === 'UNDO') {
      if (past.length === 0) return history;
      return { past: past.slice(0, -1), present: past[past.length - 1], future: [present, ...future] };
    }
    if (action.type === 'REDO') {
      if (future.length === 0) return history;
      return { past: [...past, present], present: future[0], future: future.slice(1) };
    }

    const newPresent = graphReducer(present, action);
    if (newPresent === present) return history;

    if (action.type === 'MOVE_BLOCK') {
      const isSameDrag = dragBlockId === action.payload.blockId;
      dragBlockId = action.payload.blockId;
      if (isSameDrag) {
        // still dragging the same block — update present in place, don't grow past
        return { past, present: newPresent, future: [] };
      }
      // first move of a new drag — record the pre-drag state once
      return { past: [...past, present], present: newPresent, future: [] };
    }

    dragBlockId = null; // any non-move action ends "drag mode"
    return { past: [...past, present], present: newPresent, future: [] };
  };
}