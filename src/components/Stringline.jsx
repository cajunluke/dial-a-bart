import { useId, useLayoutEffect, useRef, useState } from "react";
import { STATIONS } from '../stations.js';
import { LINES } from '../lines.js';
import ChartArea from "./ChartArea.jsx";

// chart area edges, in viewBox units
const CHART = Object.freeze({ top: 0, bottom: 500, left: 0, right: 1000 });
const CHART_VIEWBOX = `${CHART.left} ${CHART.top} ${CHART.right - CHART.left} ${CHART.bottom - CHART.top}`;

function TimeGridLine({ label, at: y }) {
  // builds in 2px between the axis and the labels
  const x = CHART.left - 2;
  
  return (
    <>
      <text className="yAxisLabel" x={x} y={y}>{label}</text>
      <line x1={CHART.left} y1={y} x2={CHART.right} y2={y} />
    </>
  );
}

function StationGridLine({ label, at: x }) {
  // builds in 2px between the axis and the labels
  const y = CHART.bottom + 2;
  
  return (
    <>
      <text className="xAxisLabel" x={x} y={y} transform={`rotate(-60 ${x} ${y})`}>
        {label}
      </text>
      <line x1={x} y1={CHART.top} x2={x} y2={CHART.bottom} />
    </>
  );
}

const terminalNames = line => {
  return [line.stations.at(0), line.stations.at(-1)]
    .map(station => STATIONS[station].name)
    .sort();
};

const buildChartLabel = (line) => {
  const [termA, termB] = terminalNames(line);

  return `Time–distance chart (stringline) of ${line.name} Line trains ` +
    `between ${termA} and ${termB}, showing other lines where appropriate.`;
};

function Header({ line }) {
  const terminals = terminalNames(line).join(' – ');
  
  const headwayID = useId();
  const offsetID = useId();
  
  const [headway, setHeadway] = useState(15);
  const [offset, setOffset] = useState(0);
  
  const headwayChange = event => {
    const { valueAsNumber: value } = event.target;
    setHeadway(value);
    
    // if offset would be out of bounds of the new headway, reset offset to 0
    if(offset >= value) {
      setOffset(0);
    }
  };
  
  const offsetChange = event => {
    const { valueAsNumber: value } = event.target;
    
    // keep offset within [0..headway)
    setOffset(((value % headway) + headway) % headway);
  };
  
  return (
    <>
      <div id="stringlineHeader" style={{ background: `${line.color}70` }}>
        <span>{`${line.name} Line (${terminals})`}</span>
      </div>
      <div className="toolbar" style={{ background: `${line.color}38` }}>
        <span className="toolbarItem">
          <input type="button" value="🔄" title="Reverse Direction" disabled />
        </span>
        <span className="toolbarItem">
          <label htmlFor={headwayID}>Headway</label>
          <input
            id={headwayID}
            type="number"
            min="0"
            value={headway}
            onChange={headwayChange}
          />
        </span>
        <span className="toolbarItem">
          <label htmlFor={offsetID}>Headway Offset</label>
          <input
            id={offsetID}
            type="number"
            value={offset}
            onChange={offsetChange}
          />
        </span>
      </div>
    </>
  );
}

function Stringline({ editingLine }) {
  const line = LINES[editingLine];
  
  const stringlineYHours = 1;
  const yAxisInMinutes = stringlineYHours * 60;
  
  const yAxisLabels = ["×:00"];
  for(let i = 0; i < stringlineYHours; i++) {
    ["×:45", "×:30", "×:15", "×:00"].forEach(label => yAxisLabels.push(label));
  }
  
  // y axis labels and grid lines
  const yAxisHeight = CHART.bottom - CHART.top;
  // x axis labels and grid lines
  const xAxisLength = CHART.right - CHART.left;
  
  // pixels per kilometer
  const xResolution = xAxisLength / line.lineLength;
  // pixels per minute
  const yResolution = yAxisHeight / yAxisInMinutes;
  
  const toX = milepoint => milepoint * xResolution + CHART.left;
  // time goes up, but the SVG origin is top-left
  const toY = minute => CHART.bottom - minute * yResolution;
  
  const chartAreaClipID = useId();
  
  const gridLinesRef = useRef();
  const [viewBox, setViewBox] = useState(CHART_VIEWBOX);

  // fit the viewBox around the plot area and its axis labels, in viewBox units
  useLayoutEffect(() => {
    const { x, y, width, height } = gridLinesRef.current.getBBox();
    setViewBox(`${x} ${y} ${width} ${height}`);
  }, [line]);

  return (
    <div id="timings">
      <Header line={line} />
      <svg viewBox={viewBox} role="img" aria-label={buildChartLabel(line)}>
        <defs>
          <clipPath id={chartAreaClipID}>
            <rect x={CHART.left} y={CHART.top} width={xAxisLength} height={yAxisHeight} />
          </clipPath>
        </defs>
        
        <g className="gridLines" ref={gridLinesRef}>
          {yAxisLabels.map((label, index) => {
            const y = CHART.top + (index / (yAxisLabels.length - 1)) * yAxisHeight;
            return <TimeGridLine key={`${label}${y}`} at={y} label={label} />;
          })}
          {line.stationAxisLabels.map(({ label, code, milepoint }) => {
            return <StationGridLine key={code} at={toX(milepoint)} label={label} />;
          })}
        </g>
        
        <g className="runLines" clipPath={`url(#${chartAreaClipID})`}>
          <ChartArea line={line} editingLine={editingLine} toX={toX} toY={toY} />
        </g>
        
        {/* put major axes on top of everything */}
        <path
          className="majorAxis"
          d={`
            M ${CHART.left} ${CHART.top}
            V ${CHART.bottom}
            H ${CHART.right}
          `}
        />
      </svg>
    </div>
  );
}

export default function StringlineWrapper({ editingLine }) {
  if (editingLine === undefined) {
    return null;
  }
  
  return <Stringline editingLine={editingLine} />;
}
