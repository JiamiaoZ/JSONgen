export function stateToJSON(state) {
  const output = {};

  for (const blockId of state.blockOrder) {
    const block = state.blocks[blockId];
    if (!block) continue; // safety guard against stale ids

    output[block.name] = block.steps.map(step => stepToJSONEntry(step, state.tags));
  }

  return output;
}

function stepToJSONEntry(step, tags) {
  const entry = {};

  for (const field of step.fields) {
    const tag = tags[field.tagId];
    if (!tag) continue; // tag was deleted but field still references it — skip rather than crash
    entry[tag.name] = field.value;
  }

  if (step.choices.length > 0) {
    entry.choices = step.choices.map(choice => {
      const c = { label: choice.label, next: choice.next };
      if (choice.server_trigger_id) {
        c.server_trigger_id = choice.server_trigger_id;
      }
      return c;
    });
  }

  return entry;
}