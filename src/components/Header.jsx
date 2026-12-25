import { useId, useState } from "react";

const DIRECTIONS = Object.freeze({
  FORWARD: Object.freeze({ label: "➡️", index: 1 }),
  BOTH: Object.freeze({ label: "↔️", index: 0 }),
  REVERSE: Object.freeze({ label: "⬅️", index: -1 }),
});

export default function Header({ line, onLineChange, leftTerminal, rightTerminal }) {
  const headwayID = useId();
  const offsetID = useId();
  const reverseOffsetID = useId();
  const showOthersID = useId();
  
  const { headway, offset: [offset, reverseOffset] } = line;
  
  const headwayChange = event => {
    const { valueAsNumber: value } = event.target;
    
    // ignore empty, zero, or negative input: a headway below 1 would never finish computing runs
    if(!(value >= 1)) {
      return;
    }
    
    // if offsets would be out of bounds of the new headway, reset to 0
    const newOffset = offset >= value ? 0 : offset;
    const newReverseOffset = reverseOffset >= value ? 0 : reverseOffset;
    onLineChange({ headway: value, offset: [newOffset, newReverseOffset] });
  };
  
  const offsetChange = event => {
    const { valueAsNumber: value } = event.target;
    
    // ignore empty input
    if(Number.isNaN(value)) {
      return;
    }
    
    // keep offset within [0..headway)
    const newOffset = ((value % headway) + headway) % headway;
    onLineChange({ offset: [newOffset, reverseOffset] });
  };
  
  const reverseOffsetChange = event => {
    const { valueAsNumber: value } = event.target;
    
    // ignore empty input
    if(Number.isNaN(value)) {
      return;
    }
    
    // keep offset within [0..headway)
    const newReverseOffset = ((value % headway) + headway) % headway;
    onLineChange({ offset: [offset, newReverseOffset] });
  };
  
  const [shownDirection, setShownDirection] = useState(DIRECTIONS.FORWARD);
  const toggleDirections = () => {
    setShownDirection((oldDirection) => {
      if(oldDirection === DIRECTIONS.FORWARD) {
        return DIRECTIONS.BOTH;
      } else if(oldDirection === DIRECTIONS.BOTH) {
        return DIRECTIONS.REVERSE;
      } else if(oldDirection === DIRECTIONS.REVERSE) {
        return DIRECTIONS.FORWARD;
      }
    });
  };
  
  const [showOthers, setShowOthers] = useState(true);
  const onShowOthersChange = event => {
    setShowOthers(event.target.checked);
  };
  
  const showForward = shownDirection === DIRECTIONS.FORWARD || shownDirection === DIRECTIONS.BOTH;
  const showReverse = shownDirection === DIRECTIONS.REVERSE || shownDirection === DIRECTIONS.BOTH;
  
  return (
    <>
      <div id="stringlineHeader" style={{ background: `${line.color}70` }}>
        <span>{`${line.name} Line (${[leftTerminal, rightTerminal].join(" – ")})`}</span>
      </div>
      <div className="toolbar" style={{ background: `${line.color}38` }}>
        <span className="toolbarSection">
          <span className="toolbarItem">
            <label htmlFor={headwayID}>Headway</label>
            <input
              id={headwayID}
              type="number"
              min="2"
              value={headway}
              onChange={headwayChange}
            />
          </span>
          <span className="toolbarItem">
            <input
              type="checkbox"
              id={showOthersID}
              checked={showOthers}
              onChange={onShowOthersChange}
            />
            <label htmlFor={showOthersID}>Show All Lines</label>
          </span>
        </span>
        <span className="toolbarSection">
          <span className={showReverse ? "toolbarItem" : "toolbarItem hidden"}>
            <label htmlFor={reverseOffsetID}>Reverse Headway Offset</label>
            <input
              id={reverseOffsetID}
              type="number"
              value={reverseOffset}
              onChange={reverseOffsetChange}
            />
          </span>
          <span className="toolbarItem">
            <input
              type="button"
              value={shownDirection.label}
              title="Toggle which directions to show"
              onClick={toggleDirections}
            />
          </span>
          <span className={showForward ? "toolbarItem" : "toolbarItem hidden"}>
            <label htmlFor={offsetID}>Headway Offset</label>
            <input
              id={offsetID}
              type="number"
              value={offset}
              onChange={offsetChange}
            />
          </span>
        </span>
      </div>
    </>
  );
}
