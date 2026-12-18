import { STATIONS } from '../stations.js';
import { LINES } from '../lines.js';

export const stringlineCanvasSize = { width: 1250, height: 650 };

const traceLinesBetweenPoints = (context, points) => {
  const [firstPoint, ...otherPoints] = points;
  
  context.moveTo(firstPoint.x, firstPoint.y);
  
  otherPoints.forEach(({ x, y }) => {
    context.lineTo(x, y);
  });
};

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

export const drawStringline = (canvas, currentLineIndex) => {
  // these are duplicated in lines.js
  const stringlineYHours = 1;
  const yAxisInMinutes = stringlineYHours * 60;
  
  const context = canvas.getContext("2d");
  
  context.clearRect(0, 0, stringlineCanvasSize.width, stringlineCanvasSize.height);
  
  const line = LINES[currentLineIndex];
  
  const minorGridColor = "#00000033";
  
  const chartTop = 20;
  const chartBottom = stringlineCanvasSize.height - 50;
  const chartLeft = 50;
  const chartRight = stringlineCanvasSize.width - 20;
  
  // y axis labels and grid lines
  const yAxisHeight = chartBottom - chartTop;
  const yAxisLabels = ["×:00"];
  for(let i = 0; i < stringlineYHours; i++) {
    ["×:45", "×:30", "×:15", "×:00"].forEach(label => yAxisLabels.push(label));
  }
  
  yAxisLabels.forEach((label, index) => {
    const yLoc = ((index/(yAxisLabels.length-1)) * yAxisHeight) + chartTop;
    
    // draw label
    context.beginPath();
    
    context.lineWidth = 1;
    context.font = "12px sans-serif";
    context.textAlign = "end";
    
    // get text height to shift text down to vertically center on point
    const textSize = context.measureText(label);
    const yOffset = Math.round(textSize.actualBoundingBoxAscent/2);
    
    context.fillText(label, Math.round(chartLeft - 5), Math.round(yLoc + yOffset));
    
    context.stroke();
    context.closePath();
    
    // draw gridline
    context.beginPath();
    
    context.lineWidth = 1;
    context.strokeStyle = minorGridColor;
    
    context.moveTo(chartLeft, yLoc);
    context.lineTo(chartRight, yLoc);
    
    context.stroke();
    context.closePath();
  });
  
  // x axis labels and grid lines
  const xAxisLength = chartRight - chartLeft;
  
  // pixels per kilometer
  const xResolution = xAxisLength / line.lineLength;
  // pixels per minute
  const yResolution = yAxisHeight / yAxisInMinutes;
  
  const visitedStationsByOtherLineIndex = [];
  for(let i = 0; i < LINES.length; i++) {
    // pre-fill array with empty objects
    visitedStationsByOtherLineIndex.push({});
  }
  
  line.runs[0].forEach(({ station, milepoint }) => {
    STATIONS[station].lines.forEach(lineIndex => {
      if(lineIndex !== currentLineIndex) {
        visitedStationsByOtherLineIndex[lineIndex][station] = milepoint;
      }
    });
  });
  
  visitedStationsByOtherLineIndex.forEach((otherStations, lineIndex) => {
    if(Object.keys(otherStations).length === 0) {
      // no stations to draw, skip
      return;
    }
    
    // draw other line's stringline
    const otherLine = LINES[lineIndex];
    
    // get correct runs to draw
    const { runs } = findDirectionalRun(
      line.stations, 
      { stations: otherLine.stations, runs: otherLine.runs }, 
      { stations: otherLine.istations, runs: otherLine.iruns },
    );
    
    context.beginPath();
    
    context.strokeStyle = otherLine.color;
    context.lineWidth = 2;
    
    runs.forEach(waypoints => {
      // draw only waypoints that are on the same segment as the edited line
      const cowaypoints = waypoints.filter(({ station }) => otherStations.hasOwnProperty(station));
      
      // convert waypoints to coordinates
      const points = cowaypoints.map(({ station, minute }) => {
        // use editing line's milepoints
        const milepoint = otherStations[station];
        
        // convert milepoint to x
        const x = (milepoint * xResolution) + chartLeft;
        
        // convert minute to y
        // time goes up, but the origin is top-left
        const y = chartBottom - (minute * yResolution);
        
        return { x, y };
      });
      
      traceLinesBetweenPoints(context, points);
    });
    
    context.stroke();
    context.closePath();
  });
  
  // draw primary line's stringline
  context.beginPath();
  
  context.strokeStyle = line.color;
  context.lineWidth = 4;
  
  line.runs.forEach(waypoints => {
    // convert waypoints to coordinates
    const points = waypoints.map(({ milepoint, minute }) => {
      // convert milepoint to x
      const x = (milepoint * xResolution) + chartLeft;
      
      // convert minute to y
      // time goes up, but the origin is top-left
      const y = chartBottom - (minute * yResolution);
      
      return { x, y };
    });
    
    traceLinesBetweenPoints(context, points);
  });
  
  context.stroke();
  context.closePath();
  
  // we draw the stringlines outside the chart area, so cover that with white
  context.beginPath();
  context.fillStyle = "#ffffff";  
  context.fillRect(chartLeft - 1, 0, xAxisLength + 2, chartTop);
  context.fillRect(chartLeft - 1, chartBottom, xAxisLength + 2, stringlineCanvasSize.height - chartBottom);
  context.closePath();
  
  // draw x axis labels after we cover the chart overlap
  line.stationAxisLabels.forEach(({ label, milepoint }) => {
    const xLoc = (milepoint * xResolution) + chartLeft;
        
    // draw label
    context.beginPath();
        
    context.lineWidth = 1;
    context.fillStyle = "#000000";
    context.font = "12px sans-serif";
    context.textAlign = "start";
    
    // get text height to shift text down to vertically center on point
    const textSize = context.measureText(label);
    const xOffset = Math.round(textSize.width/2);
    
    const yLoc = chartBottom + 5 + Math.round(textSize.actualBoundingBoxAscent);
    context.fillText(label, xLoc - xOffset, yLoc);
    
    context.stroke();
    context.closePath();
        
    // draw gridline
    context.beginPath();
    
    context.lineWidth = 1;
    context.strokeStyle = minorGridColor;
    
    context.moveTo(xLoc, chartTop);
    context.lineTo(xLoc, chartBottom);
    
    context.stroke();
    context.closePath();
  });
  
  // draw axes
  // this is last so they show up on top
  context.beginPath();
  
  context.strokeStyle = "black";
  context.lineWidth = 2;
  
  context.moveTo(chartLeft, chartTop);
  context.lineTo(chartLeft, chartBottom);
  context.lineTo(chartRight, chartBottom);
  
  context.stroke();
  context.closePath();
};
