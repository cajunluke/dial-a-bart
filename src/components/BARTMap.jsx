import { useEffect, useRef } from 'react';
import { drawMap, mapCanvasSize } from '../draw/map.js';
import { useDevicePixelRatio } from './hooks/useDevicePixelRatio.js';

export default function BARTMap({ lines, stationLines, selectedSegment, selectedLine }) {
  const canvasRef = useRef();
  const dpr = useDevicePixelRatio();

  useEffect(() => {
    drawMap(canvasRef.current, { lines, stationLines, selectedSegment, selectedLine });
  }, [lines, stationLines, selectedSegment, selectedLine, dpr]);

  return (
    <div id="map">
      <canvas
        ref={canvasRef}
        className="frame"
        width={Math.round(mapCanvasSize.width * dpr)}
        height={Math.round(mapCanvasSize.height * dpr)}
        style={{ width: `${mapCanvasSize.width}px`, height: `${mapCanvasSize.height}px` }}
      />
    </div>
  );
}
