export const DIRECTIONS = Object.freeze({
  FORWARD: Object.freeze({ label: "➡️", index: 1 }),
  BOTH: Object.freeze({ label: "↔️", index: 0 }),
  REVERSE: Object.freeze({ label: "⬅️", index: -1 }),
});

export const showsForward = direction => direction.index >= 0;
export const showsReverse = direction => direction.index <= 0;
