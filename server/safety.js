// Hard rule: nothing involving minors, ever. This is a first-line text check;
// the story prompt also requires every character to be an adult, and image
// providers apply their own policies on top.
const MINOR_TERMS = [
  'child', 'children', 'kid', 'kids', 'minor', 'minors', 'underage', 'under age',
  'teen', 'teens', 'teenager', 'teenage', 'schoolgirl', 'schoolboy', 'preteen',
  'boy', 'girl', 'loli', 'shota', 'infant', 'baby', 'toddler', 'juvenile',
  'high school', 'middle school', 'elementary school', 'junior high',
];
const AGE_PATTERN = /\b(1[0-7]|[1-9])\s*(-|\s)?\s*(yo|y\/o|years?[\s-]?old|yrs?[\s-]?old)\b/i;

export function checkStoryText(text) {
  const lower = ` ${String(text).toLowerCase()} `;
  const hit = MINOR_TERMS.find((t) => new RegExp(`\\b${t}\\b`).test(lower));
  if (hit || AGE_PATTERN.test(lower)) {
    return {
      ok: false,
      reason:
        'Stories here can only involve adults. Please remove any references to children, teens, or school ages.',
    };
  }
  return { ok: true };
}
