export const DIRECTIONS = Object.freeze({
  FORWARD: Object.freeze({ label: "➡️", index: 1 }),
  BOTH: Object.freeze({ label: "↔️", index: 0 }),
  REVERSE: Object.freeze({ label: "⬅️", index: -1 }),
});

export const showsForward = direction => direction.index >= 0;
export const showsReverse = direction => direction.index <= 0;

// the order the toolbar button steps through; `by` is 1 (next) or -1 (previous)
const CYCLE = Object.freeze([DIRECTIONS.FORWARD, DIRECTIONS.BOTH, DIRECTIONS.REVERSE]);

export const stepDirection = (direction, by) => {
  return CYCLE.at((CYCLE.indexOf(direction) + by) % CYCLE.length);
};
