import { useEffect, useRef, useState } from 'react';
import { drawMap, mapCanvasSize, stationAt, stationPosition } from '../draw/map.js';
import { STATIONS } from '../stations.js';
import { useDevicePixelRatio } from './hooks/useDevicePixelRatio.js';

function StationTooltip({ code }) {
  const { x, y } = stationPosition(code);
  return <div className="mapTooltip" style={{ left: `${x}px`, top: `${y}px` }}>{STATIONS[code].name}</div>;
}

export default function BARTMap({ lines, stationLines, selectedSegment, selectedLine }) {
  const canvasRef = useRef();
  const dpr = useDevicePixelRatio();

  useEffect(() => {
    drawMap(canvasRef.current, { lines, stationLines, selectedSegment, selectedLine });
  }, [lines, stationLines, selectedSegment, selectedLine, dpr]);

  const [hoveredStation, setHoveredStation] = useState();

  const onMouseMove = event => {
    // relative to the canvas, inside its border
    const { offsetX: x, offsetY: y } = event.nativeEvent;
    setHoveredStation(stationAt({ x, y }));
  };

  return (
    <div id="map">
      <canvas
        ref={canvasRef}
        className="frame"
        width={Math.round(mapCanvasSize.width * dpr)}
        height={Math.round(mapCanvasSize.height * dpr)}
        style={{ width: `${mapCanvasSize.width}px`, height: `${mapCanvasSize.height}px` }}
        onMouseMove={onMouseMove}
        onMouseLeave={() => setHoveredStation(undefined)}
      />
      {hoveredStation && <StationTooltip code={hoveredStation} />}
    </div>
  );
}
