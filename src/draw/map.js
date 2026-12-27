import { LANDFORMS } from '../landforms.js';
import { STATIONS } from '../stations.js';
import { SEGMENTS } from '../lines.js';

export const mapCanvasSize = { width: 700, height: 557 };

// station colors, depending on whether any line stops there
const SERVED_COLORS = Object.freeze({ leader: "#7d7d7d", circle: "black", name: "black" });
const UNSERVED_COLORS = Object.freeze({ leader: "#aaa", circle: "#aaa", name: "#aaa" });

const convertPoint = ({ x, y }) => {
  return {
    x: Math.round(x * mapCanvasSize.width), 
    y: Math.round(y * mapCanvasSize.height),
  };
};

// where each station's dot and label are drawn, in CSS pixels
const STATION_POSITIONS = Object.entries(STATIONS).map(([code, { location, angle }]) => {
  const { x, y } = convertPoint(location);
  const radians = angle / 180 * Math.PI;
  
  // the label starts just past the end of the 10px leader line
  const label = { x: x + 13 * Math.sin(radians), y: y + 13 * Math.cos(radians) + 2 };
  return { code, x, y, label };
});

// hover areas: a little larger than the 5px dot, and the approximate size of a four-letter label
const DOT_HOVER_RADIUS = 7;
const LABEL_SIZE = Object.freeze({ width: 24, height: 12 });

/**
 * the code of the station whose dot or label is at a point on the map (in CSS pixels), if any
 */
export const stationAt = ({ x, y }) => {
  const dot = STATION_POSITIONS.find(station => {
    return Math.hypot(x - station.x, y - station.y) <= DOT_HOVER_RADIUS;
  });
  if(dot) {
    return dot.code;
  }
  
  // some labels overlap, so choose the one whose center is closest
  let closestCode;
  let closestDistance = Infinity;
  STATION_POSITIONS.forEach(({ code, label }) => {
    // `label` is the left end of the text's baseline
    const dx = Math.abs(x - (label.x + LABEL_SIZE.width / 2));
    const dy = Math.abs(y - (label.y - 4));
    const distance = Math.hypot(dx, dy);
    
    if(dx <= LABEL_SIZE.width / 2 && dy <= LABEL_SIZE.height / 2 && distance < closestDistance) {
      closestCode = code;
      closestDistance = distance;
    }
  });
  return closestCode;
};

export const stationPosition = code => STATION_POSITIONS.find(station => station.code === code);

const getTangent = degrees => {
  // for horizontal and vertical cases, we want a convenient, round number to check against
  switch(degrees) {
    case 0:
    case 180:
      // horizontal
      return 0;
    case 90:
    case 270:
      // vertical
      return Infinity;
    default:
      // otherwise, just use normal math
      return -Math.tan(degrees * Math.PI/180);
  }
};

const drawLines = (context, lines, state) => {
  // map<string, int> counting lines currently visited
  const visitedLines = {};
  
  lines.forEach((line, index) => {
    const isSelected = state.selectedLine === index;
    
    context.beginPath();
    context.strokeStyle = line.color;
    context.lineWidth = isSelected ? 5 : 3;
    
    const points = line.stations.map(station => {
      const { location, angle } = STATIONS[station];
      const visitingLines = state.stationLines[station].length;
      
      const point = convertPoint(location);
      
      if(visitingLines === 1) {
        // one line visiting means no offset needed
        return {
          angle,
          ...point,
        };
      }
      
      // get and increment visitedLines for this station
      const alreadyVisited = visitedLines[station] ?? 0;
      visitedLines[station] = alreadyVisited + 1;
      
      // offset line by how many have already been here

      const lineWidth = 3;
            
      const offset = lineWidth * (alreadyVisited - ((visitingLines - 1) / 2.));
      
      const xOffset = offset * Math.sin(angle / 180 * Math.PI);
      const yOffset = offset * Math.cos(angle / 180 * Math.PI);
      
      return {
        angle,
        x: point.x + xOffset,
        y: point.y + yOffset,
      };
    });
        
    for(let i=0; i < points.length; i++) {
      const { angle, x, y } = points[i];
      
      if(i === 0) {
        // first point is a moveTo
        context.moveTo(x, y);
        
        // continue to next point
        continue;
      }
      
      // for non-first points, we want to check against the previous point
      const prevPoint = points[i-1];
      
      // first check the angle
      if(angle === prevPoint.angle) {
        // if the angles are the same, just draw the line
        context.lineTo(x, y);
        
        // and go to next point
        continue;
      }
      
      // if the angles are not the same, draw a nice curve between the lines
      const tangent = getTangent(angle);
      const prevTangent = getTangent(prevPoint.angle);
            
      // compute the intersection point of the lines
      let iy,ix;
      if(tangent === 0 || tangent === Infinity) {
        // current is horizontal or vertical
        if(prevTangent === 0 || prevTangent === Infinity) {
          // both are horiz/vert (but not the same)
          
          if(tangent === 0) {
            // was vert, is horiz
            iy = y;
            ix = prevPoint.x;
          } else {
            // was horiz, is vert
            iy = prevPoint.y;
            ix = x;
          }
        } else {
          // was slopey, is horiz/vert
          
          if(tangent === 0) {
            // was slopey, is horiz
            iy = y;
            ix = (y - prevPoint.y)/prevTangent + prevPoint.x;
          } else {
            // was slopey, is vert
            iy = prevTangent * (x - prevPoint.x) + prevPoint.y;
            ix = x;
          }
        }
      } else if (prevTangent === 0 || prevTangent === Infinity) {
        // previous is horizontal or vertical, current is slopey
        
        if(prevTangent === 0) {
          // was horiz, is slopey
          iy = prevPoint.y;
          ix = (prevPoint.y - y)/tangent + x;
        } else {
          // was vert, is slopey
          iy = tangent * (prevPoint.x - x) + y;
          ix = prevPoint.x;
        }
      } else {
        // both are slopey
        
        // y - y0 = m0 * (x - x0)
        const y0 = y;
        const x0 = x;
        const m0 = tangent;
        
        // y - y1 = m1 * (x - x1)
        const y1 = prevPoint.y;
        const x1 = prevPoint.x;
        const m1 = prevTangent;
        
        // two slope-intercept equations artisanally solved simultaneously for your pleasure
        ix = (m1*x1 - m0*x0 + y0 - y1) / (m1 - m0);
        iy = (x0 - x1 + y1/m1 - y0/m0) * (m0 * m1) / (m0 - m1);
      }
      
      // a cubic Bézier can model a quadratic Bézier by setting both control points
      // two-thirds of the way between the endpoint and the quadratic's single point
      
      // 2/3rd of the way between previous and intercept
      const cp1 = { x: (ix + ix + prevPoint.x)/3, y: (iy + iy + prevPoint.y)/3, };
      // 2/3rd of the way between current and intercept
      const cp2 = { x: (ix + ix + x)/3, y: (iy + iy + y)/3, };
      
      // Cubic Bézier curve
      context.bezierCurveTo(cp1.x, cp1.y, cp2.x, cp2.y, x, y);
    }
    
    context.stroke();
    context.closePath();
  });
};

export const drawMap = (map, state) => {
  const context = map.getContext("2d");
  
  // draw in CSS pixels, scaled up to however many device pixels the canvas has
  context.setTransform(map.width / mapCanvasSize.width, 0, 0, map.height / mapCanvasSize.height, 0, 0);
  
  // clear all previous drawing
  context.clearRect(0, 0, mapCanvasSize.width, mapCanvasSize.height);
  
  // draw background
  LANDFORMS.forEach(({ color, path }) => {
    context.beginPath();
    context.fillStyle = color;
    context.lineWidth = 0;
    
    // start at the last point
    const startPoint = convertPoint(path[path.length-1]);
    context.moveTo(startPoint.x, startPoint.y);
    
    path.forEach(point => {
      const {x, y} = convertPoint(point);
      
      context.lineTo(x, y);
    });
    
    context.fill();
    context.closePath();
  });
  
  // draw lines
  drawLines(context, state.lines, state);
  
  // draw station circles
  // if no selected segment, highlight nothing
  const highlightStations = SEGMENTS[state.selectedSegment]?.stations ?? [];
  
  STATION_POSITIONS.forEach(({ code, x, y, label }) => {
    const { angle } = STATIONS[code];
    
    // `stationLines` only has entries for stations that at least one line visits
    const colors = state.stationLines[code] ? SERVED_COLORS : UNSERVED_COLORS;
    
    // draw line to station text along station angle
        
    context.beginPath();
    
    const lineLength = 10;
    
    context.strokeStyle = colors.leader;
    context.lineWidth = 2;
    
    context.moveTo(x, y);
    
    const xOffset = lineLength * Math.sin(angle / 180 * Math.PI);
    const yOffset = lineLength * Math.cos(angle / 180 * Math.PI);
    
    context.lineTo(x + xOffset, y + yOffset);
    
    context.stroke();
    context.closePath();
    
    context.beginPath();
    
    // draw station circle (blue if highlighted)
    if(highlightStations.includes(code)) {
      context.fillStyle = "cornflowerblue";
    } else {
      context.fillStyle = "white";
    }
    
    context.strokeStyle = colors.circle;
    context.lineWidth = 1;
    
    context.ellipse(x, y, 5, 5, 0, 0, 2 * Math.PI);
    context.fill();
    context.stroke();
    context.closePath();
    
    // draw station name
    context.beginPath();
    
    context.fillStyle = colors.name;
    context.lineWidth = 1;
    context.font = "11px sans-serif";
    context.fillText(code, label.x, label.y);
    
    context.closePath();
  });
};
