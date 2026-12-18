import { useEffect, useRef } from 'react';
import { STATIONS } from '../stations.js';
import { LINES } from '../lines.js';
import { drawStringline, stringlineCanvasSize } from '../draw/stringline.js';

export default function Stringline({ editingLine }) {
  const canvasRef = useRef();

  useEffect(() => {
    if (editingLine === undefined) {
      return;
    }
    
    drawStringline(canvasRef.current, editingLine);
  }, [editingLine]);

  if (editingLine === undefined) {
    return null;
  }

  const line = LINES[editingLine];
  const terminals = [line.stations.at(0), line.stations.at(-1)]
    .map(station => STATIONS[station].name)
    .sort()
    .join(' – ');

  return (
    <div id="timings">
      <div id="stringlineHeader" style={{ background: `${line.color}50` }}>
        <span id="lineID">{`${line.name} Line   (${terminals})`}</span>
      </div>
      <canvas
        ref={canvasRef}
        width={stringlineCanvasSize.width}
        height={stringlineCanvasSize.height}
      />
    </div>
  );
}
