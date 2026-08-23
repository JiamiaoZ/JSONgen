// Deterministic pastel-on-dark color per tag id, so a tag's color is stable
// across the palette, field labels, and steps without storing it in state.

const HUES = [210, 265, 150, 30, 340, 190, 45, 285]; // spread around the wheel, avoids the amber accent (~40) clash where possible

export function colorForTag(tagId) {
  let hash = 0;
  for (let i = 0; i < tagId.length; i++) {
    hash = (hash * 31 + tagId.charCodeAt(i)) >>> 0;
  }
  const hue = HUES[hash % HUES.length];
  return `hsl(${hue}, 45%, 62%)`;
}