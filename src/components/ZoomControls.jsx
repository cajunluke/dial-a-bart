import { MAX_RANGE, MIN_RANGE, stepRange } from "../timeRange.js";

export default function ZoomControls({ range, setRange, style }) {
  const zoom = (event, by) => {
    const { shiftKey } = event;
    setRange(oldRange => stepRange(oldRange, by, shiftKey));
  };
  
  return (
    <div className="zoomControls" style={style}>
      <button
        type="button"
        aria-label="Zoom in"
        title="Zoom in by 15 minutes (shift-click for an hour)"
        disabled={range <= MIN_RANGE}
        onClick={event => zoom(event, -1)}
      >
        +
      </button>
      <button
        type="button"
        aria-label="Zoom out"
        title="Zoom out by 15 minutes (shift-click for an hour)"
        disabled={range >= MAX_RANGE}
        onClick={event => zoom(event, 1)}
      >
        −
      </button>
    </div>
  );
}
