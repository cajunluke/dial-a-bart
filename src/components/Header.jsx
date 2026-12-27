import { useId } from "react";
import { showsForward, showsReverse, stepDirection } from "../directions.js";

export default function Header({
  line,
  onLineChange,
  leftTerminal,
  rightTerminal,
  showPrimaryOnly,
  setPrimaryOnly,
  shownDirection,
  setShownDirection,
}) {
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
  
  const onDirectionClick = event => {
    const by = event.shiftKey ? -1 : 1;
    setShownDirection(direction => stepDirection(direction, by));
  };
  
  const onDirectionContextMenu = event => {
    // step backwards instead of opening the browser's menu
    event.preventDefault();
    setShownDirection(direction => stepDirection(direction, -1));
  };
  
  const onShowPrimaryOnly = event => {
    setPrimaryOnly(event.target.checked);
  };
  
  const showForward = showsForward(shownDirection);
  const showReverse = showsReverse(shownDirection);
  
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
              checked={showPrimaryOnly}
              onChange={onShowPrimaryOnly}
            />
            <label htmlFor={showOthersID}>Show {line.name} Line Only</label>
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
              title="Toggle which directions to show (shift-click or right-click to go back)"
              onClick={onDirectionClick}
              onContextMenu={onDirectionContextMenu}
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
