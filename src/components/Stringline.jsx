import { useId, useLayoutEffect, useRef, useState } from "react";
import { STATIONS } from '../stations.js';
import { STRINGLINE_HOURS, STRINGLINE_MINUTES } from "../lines.js";
import { DIRECTIONS, showsForward, showsReverse } from "../directions.js";
import ChartArea from "./ChartArea.jsx";
import Header from "./Header.jsx";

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

const buildChartLabel = (name, termA, termB) => {
  return `Time–distance chart (stringline) of ${name} Line trains ` +
    `between ${termA} and ${termB}, showing other lines where appropriate.`;
};

function Stringline({ editingLine, lines, stationLines, onLineChange }) {
  const line = lines[editingLine];
  
  const yAxisLabels = ["×:00"];
  for(let i = 0; i < STRINGLINE_HOURS; i++) {
    ["×:45", "×:30", "×:15", "×:00"].forEach(label => yAxisLabels.push(label));
  }
  
  // y axis labels and grid lines
  const yAxisHeight = CHART.bottom - CHART.top;
  // x axis labels and grid lines
  const xAxisLength = CHART.right - CHART.left;
  
  // pixels per kilometer
  const xResolution = xAxisLength / line.lineLength;
  // pixels per minute
  const yResolution = yAxisHeight / STRINGLINE_MINUTES;
  
  const toX = milepoint => milepoint * xResolution + CHART.left;
  // time goes up, but the SVG origin is top-left
  const toY = minute => CHART.bottom - minute * yResolution;
  
  const chartAreaClipID = useId();
  
  const gridLinesRef = useRef();
  const [viewBox, setViewBox] = useState(CHART_VIEWBOX);
  
  const [termA, termB] = [line.stations.at(0), line.stations.at(-1)].map(station => STATIONS[station].name);

  // fit the viewBox around the plot area and its axis labels, in viewBox units
  useLayoutEffect(() => {
    const { x, y, width, height } = gridLinesRef.current.getBBox();
    setViewBox(`${x} ${y} ${width} ${height}`);
  }, [line]);
  
  const [showPrimaryOnly, setPrimaryOnly] = useState(false);
  const [shownDirection, setShownDirection] = useState(DIRECTIONS.FORWARD);

  return (
    <div id="timings">
      <Header
        line={line}
        onLineChange={onLineChange}
        leftTerminal={termA}
        rightTerminal={termB}
        showPrimaryOnly={showPrimaryOnly}
        setPrimaryOnly={setPrimaryOnly}
        shownDirection={shownDirection}
        setShownDirection={setShownDirection}
      />
      <svg viewBox={viewBox} role="img" aria-label={buildChartLabel(line.name, termA, termB)}>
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
          <ChartArea
            line={line}
            editingLine={editingLine}
            lines={lines}
            stationLines={stationLines}
            toX={toX}
            toY={toY}
            primaryOnly={showPrimaryOnly}
            showForward={showsForward(shownDirection)}
            showReverse={showsReverse(shownDirection)}
          />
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

export default function StringlineWrapper({ editingLine, ...props }) {
  if (editingLine === undefined) {
    return null;
  }
  
  return <Stringline editingLine={editingLine} {...props} />;
}
