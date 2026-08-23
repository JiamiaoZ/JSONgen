export const initialState = {
  blocks: {},
  tags: {},
  blockOrder: []
};

// Block: { id, name, position: {x,y}, steps: [Step] }
// Step:  { id, fields: [{tagId, value}], choices: [{id, label, next, server_trigger_id}] }
// Tag:   { id, name }