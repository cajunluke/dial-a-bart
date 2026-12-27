// how much time the stringline chart shows, in minutes
export const DEFAULT_RANGE = 60;
export const MIN_RANGE = 15;
export const MAX_RANGE = 12 * 60;

const STEP = 15;
const BIG_STEP = 60;

/**
 * the range after one zoom click; `by` is 1 to show more time (zoom out) or -1 to show less (zoom in)
 */
export const stepRange = (range, by, big) => {
  const newRange = range + by * (big ? BIG_STEP : STEP);
  return Math.min(MAX_RANGE, Math.max(MIN_RANGE, newRange));
};

// minutes between time labels, widening with the range so that the labels don't overlap
const labelInterval = range => {
  if(range <= 30) {
    return 5;
  } else if(range <= 3 * 60) {
    return 15;
  } else if(range <= 6 * 60) {
    return 30;
  }
  return 60;
};

export const buildTimeLabels = range => {
  const labels = [];
  for(let minute = 0; minute <= range; minute += labelInterval(range)) {
    labels.push({ minute, label: `×:${String(minute % 60).padStart(2, "0")}` });
  }
  return labels;
};
