import { useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { STATIONS } from '../stations.js';
import { addRuns } from "../lines.js";
import { DEFAULT_RANGE, buildTimeLabels } from "../timeRange.js";
import { DIRECTIONS, showsForward, showsReverse } from "../directions.js";
import ChartArea from "./ChartArea.jsx";
import Header from "./Header.jsx";
import ZoomControls from "./ZoomControls.jsx";

// chart area edges, in viewBox units
const CHART = Object.freeze({ top: 0, bottom: 500, left: 0, right: 1000 });
const CHART_VIEWBOX = Object.freeze({
  x: CHART.left,
  y: CHART.top,
  width: CHART.right - CHART.left,
  height: CHART.bottom - CHART.top,
});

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

function Stringline({ editingLine, lines: baseLines, stationLines, onLineChange }) {
  // compute only the runs that show in the current time range
  const [range, setRange] = useState(DEFAULT_RANGE);
  const lines = useMemo(() => baseLines.map(line => addRuns(line, range)), [baseLines, range]);
  const line = lines[editingLine];
  
  // y axis labels and grid lines
  const yAxisHeight = CHART.bottom - CHART.top;
  // x axis labels and grid lines
  const xAxisLength = CHART.right - CHART.left;
  
  // pixels per kilometer
  const xResolution = xAxisLength / line.lineLength;
  // pixels per minute
  const yResolution = yAxisHeight / range;
  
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
    setViewBox({ x, y, width, height });
  }, [line]);
  
  // pin the zoom controls to the plot area's lower-right corner, inside the axis labels
  const zoomStyle = {
    right: `${(viewBox.x + viewBox.width - CHART.right) / viewBox.width * 100}%`,
    bottom: `${(viewBox.y + viewBox.height - CHART.bottom) / viewBox.height * 100}%`,
  };
  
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
      <div className="chart">
        <svg
          viewBox={`${viewBox.x} ${viewBox.y} ${viewBox.width} ${viewBox.height}`}
          role="img"
          aria-label={buildChartLabel(line.name, termA, termB)}
        >
          <defs>
            <clipPath id={chartAreaClipID}>
              <rect x={CHART.left} y={CHART.top} width={xAxisLength} height={yAxisHeight} />
            </clipPath>
          </defs>
          
          <g className="gridLines" ref={gridLinesRef}>
            {buildTimeLabels(range).map(({ minute, label }) => {
              return <TimeGridLine key={minute} at={toY(minute)} label={label} />;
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
        <ZoomControls range={range} setRange={setRange} style={zoomStyle} />
      </div>
    </div>
  );
}

export default function StringlineWrapper({ editingLine, ...props }) {
  if (editingLine === undefined) {
    return null;
  }
  
  return <Stringline editingLine={editingLine} {...props} />;
}
