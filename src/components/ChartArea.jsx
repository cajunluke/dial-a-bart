import { STATIONS } from '../stations.js';
import { LINES } from '../lines.js';

/**
 * Get the run that intersects the selected line in the correct direction
 */
const findDirectionalRun = (controlStations, dirA, dirB) => {
  // get an iterator for the selected line's stations
  const stationIterator = controlStations.values();
  
  const { stations: aStations } = dirA;
  const { stations: bStations } = dirB;
  
  // fast-forward along the main line to the intersection with this line
  // the choice of "aStations" here is arbitrary
  let searchStation;
  for(const station of stationIterator) {
    if(aStations.includes(station)) {
      searchStation = station;
      break;
    }
  }
  
  // clone the station arrays as we're going to modify them
  const aStas = [...aStations];
  const bStas = [...bStations];
  
  for(let i = 0; i < aStas.length; i++) {
    let searchNext = false;
    if(aStas[i] === searchStation) {
      searchNext = true;
    } else {
      delete aStas[i];
    }
    
    if(bStas[i] === searchStation) {
      searchNext = true;
    } else {
      delete bStas[i];
    }
    
    if(!searchNext) {
      continue;
    }
    
    const { value, done } = stationIterator.next();
    if(done) {
      break;
    }
    
    searchStation = value;
  }
  
  // get the count of truthy values
  const countAs = aStas.filter(val => val).length;
  const countBs = bStas.filter(val => val).length;
  
  // the direction with more stations remaining does in the same direction as the selection
  if(countAs > countBs) {
    return dirA;
  } else {
    return dirB;
  }
};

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

export default function ChartArea({ line, editingLine, toX, toY }) {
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
    <>
      {otherRuns}
      {primaries}
    </>
  );
}
