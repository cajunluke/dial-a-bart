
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

export default function ChartArea({
  line,
  editingLine,
  lines,
  stationLines,
  toX,
  toY,
  primaryOnly,
  showForward,
  showReverse,
}) {
  // the x axis always runs in the forward direction, but `iruns` milepoints count from the
  // opposite terminal, so position every run by its stations' forward milepoints
  const milepoints = {};
  const visitedStationsByOtherLineIndex = Array.from(lines, () => ({}));
  
  line.stationAxisLabels.forEach(({ code: station, milepoint }) => {
    milepoints[station] = milepoint;
    
    stationLines[station].forEach(lineIndex => {
      if(lineIndex !== editingLine) {
        visitedStationsByOtherLineIndex[lineIndex][station] = milepoint;
      }
    });
  });
  
  const toPoints = waypoints => {
    return waypoints.map(({ station, minute }) => {
      return { x: toX(milepoints[station]), y: toY(minute) };
    });
  };
  
  const directions = [
    { direction: "forward", shown: showForward, stations: line.stations, runs: line.runs },
    { direction: "reverse", shown: showReverse, stations: line.istations, runs: line.iruns },
  ].filter(({ shown }) => shown);
  
  const otherRuns = directions.flatMap(({ direction, stations }) => {
    return visitedStationsByOtherLineIndex.flatMap((otherStations, lineIndex) => {
      if(Object.keys(otherStations).length === 0) {
        // no stations to draw, skip
        return [];
      }
      
      // draw other line's stringline
      const otherLine = lines[lineIndex];
      
      // get the other line's runs that travel in this direction
      const { runs } = findDirectionalRun(
        stations,
        { stations: otherLine.stations, runs: otherLine.runs },
        { stations: otherLine.istations, runs: otherLine.iruns },
      );
      
      return runs.map(waypoints => {
        // draw only waypoints that are on the same segment as the edited line
        const cowaypoints = waypoints.filter(({ station }) => Object.hasOwn(otherStations, station));
        
        const key = `${otherLine.name}${direction}${waypoints[0].minute}`;
        return <RunPath key={key} color={otherLine.color} points={toPoints(cowaypoints)} />;
      });
    });
  });
  
  const primaries = directions.flatMap(({ direction, runs }) => {
    return runs.map(waypoints => {
      const key = `${line.name}${direction}${waypoints[0].minute}`;
      return <RunPath key={key} primary color={line.color} points={toPoints(waypoints)} />;
    });
  });
  
  return (
    <>
      {primaryOnly ? null : otherRuns}
      {primaries}
    </>
  );
}
