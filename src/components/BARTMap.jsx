import { useEffect, useRef } from 'react';
import { drawMap, mapCanvasSize } from '../draw/map.js';

export default function BARTMap({ selectedSegment, selectedLine }) {
  const canvasRef = useRef();

  useEffect(() => {
    drawMap(canvasRef.current, { selectedSegment, selectedLine });
  }, [selectedSegment, selectedLine]);

  return (
    <div id="map">
      <canvas
        ref={canvasRef}
        className="frame"
        width={mapCanvasSize.width}
        height={mapCanvasSize.height}
      />
    </div>
  );
}
