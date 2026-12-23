import { useId } from 'react';
import { STATIONS } from '../stations.js';
import { LINES } from '../lines.js';
import { findDirectionalRun } from '../draw/stringline.js';

function RunPath({ points, color, primary }) {
  const [firstPoint, ...otherPoints] = points;
  
  const pathd = otherPoints.reduce(
    (d, { x, y }) => `${d} L ${x} ${y}`,
    `M ${firstPoint.x} ${firstPoint.y}`
  );
  
  return (
    <path
      d={pathd}
      stroke={color}
      strokeWidth={primary ? 4 : 2}
      fill="none"
    />
  );
}

function MinorAxis({ labelClass, label, lx, ly, x1, y1, x2, y2 }) {
  return (
    <>
      <text className={labelClass} x={lx} y={ly}>
        {label}
      </text>
      <line className="minorAxis" x1={x1} y1={y1} x2={x2} y2={y2} />
    </>
  );
}

const buildChartLabel = (line) => {
  const [termA, termB] = [line.stations.at(0), line.stations.at(-1)]
    .map(station => STATIONS[station].name)
    .sort();
    
  return `Time–distance chart (stringline) of ${line.name} Line trains ` +
    `between ${termA} and ${termB}, showing other lines where appropriate.`;
};

function Stringline({ editingLine }) {
  const chartAreaClipID = useId();
  
  const line = LINES[editingLine];
  const terminals = [line.stations.at(0), line.stations.at(-1)]
    .map(station => STATIONS[station].name)
    .sort()
    .join(' – ');
  
  const stringlineYHours = 1;
  const yAxisInMinutes = stringlineYHours * 60;
  
  // internal coordinates
  const chartTop = 10;
  const chartBottom = 480;
  const chartLeft = 30;
  const chartRight = 980;
  
  // y axis labels and grid lines
  const yAxisHeight = chartBottom - chartTop;
  const yAxisLabels = ["×:00"];
  for(let i = 0; i < stringlineYHours; i++) {
    ["×:45", "×:30", "×:15", "×:00"].forEach(label => yAxisLabels.push(label));
  }
  
  // x axis labels and grid lines
  const xAxisLength = chartRight - chartLeft;
  
  // pixels per kilometer
  const xResolution = xAxisLength / line.lineLength;
  // pixels per minute
  const yResolution = yAxisHeight / yAxisInMinutes;
  
  const toX = milepoint => milepoint * xResolution + chartLeft;
  // time goes up, but the SVG origin is top-left
  const toY = minute => chartBottom - minute * yResolution;
  
  const visitedStationsByOtherLineIndex = Array.from(LINES, () => ({}));
  
  line.runs[0].forEach(({ station, milepoint }) => {
    STATIONS[station].lines.forEach(lineIndex => {
      if(lineIndex !== editingLine) {
        visitedStationsByOtherLineIndex[lineIndex][station] = milepoint;
      }
    });
  });
  
  const otherRuns = visitedStationsByOtherLineIndex.flatMap((otherStations, lineIndex) => {
    if(Object.keys(otherStations).length === 0) {
      // no stations to draw, skip
      return [];
    }
    
    // draw other line's stringline
    const otherLine = LINES[lineIndex];
    
    // get correct runs to draw
    const { runs } = findDirectionalRun(
      line.stations, 
      { stations: otherLine.stations, runs: otherLine.runs }, 
      { stations: otherLine.istations, runs: otherLine.iruns },
    );
    
    return runs.map(waypoints => {
      // draw only waypoints that are on the same segment as the edited line
      const cowaypoints = waypoints.filter(({ station }) => Object.hasOwn(otherStations, station));
      
      // convert waypoints to coordinates
      const points = cowaypoints.map(({ station, minute }) => {
        // use editing line's milepoints
        const milepoint = otherStations[station];
        
        return { x: toX(milepoint), y: toY(minute) };
      });
      
      //traceLinesBetweenPoints(otherLine.color, points); // AUXILIARY
      const key = `${otherLine.name}${waypoints[0].minute}`; // TODO: add direction
      return <RunPath key={key} color={otherLine.color} points={points} />;
    });
  });
  
  const primaries = line.runs.map(waypoints => {
    // convert waypoints to coordinates
    const points = waypoints.map(({ milepoint, minute }) => {
      return { x: toX(milepoint), y: toY(minute) };
    });
    
    //traceLinesBetweenPoints(line.color, points); // PRIMARY
    const key = `${line.name}${waypoints[0].minute}`; // TODO: add direction
    return <RunPath key={key} primary color={line.color} points={points} />;
  });
  
  return (
    <div id="timings">
      <div id="stringlineHeader" style={{ background: `${line.color}50` }}>
        <span>{`${line.name} Line (${terminals})`}</span>
      </div>
      <svg viewBox="0 0 1000 500" role="img" aria-label={buildChartLabel(line)}>
        <defs>
          <clipPath id={chartAreaClipID}>
            <rect x={chartLeft} y={chartTop} width={xAxisLength} height={yAxisHeight} />
          </clipPath>
        </defs>
        
        <g className="gridLines">
          {yAxisLabels.map((label, index) => {
            const yLoc = ((index/(yAxisLabels.length-1)) * yAxisHeight) + chartTop;
            
            return (
              <MinorAxis
                key={`${label}${yLoc}`}
                labelClass="yAxisLabel"
                label={label}
                lx={chartLeft}
                ly={yLoc}
                x1={chartLeft}
                y1={yLoc}
                x2={chartRight}
                y2={yLoc}
              />
            );
          })}
          {line.stationAxisLabels.map(({ station, milepoint }) => {
            const xLoc = toX(milepoint);
            
            return (
              <MinorAxis
                key={station}
                labelClass="xAxisLabel"
                label={station}
                lx={xLoc}
                ly={chartBottom}
                x1={xLoc}
                y1={chartTop}
                x2={xLoc}
                y2={chartBottom}
              />
            );
          })}
        </g>
        
        <g className="runLines" clipPath={`url(#${chartAreaClipID})`}>
          {otherRuns}
          {primaries}
        </g>
        
        {/* put major axes on top of everything */}
        <path
          className="majorAxis"
          d={`
            M ${chartLeft} ${chartTop}
            V ${chartBottom}
            H ${chartRight}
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
