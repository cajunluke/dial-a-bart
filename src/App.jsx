import { useMemo, useState } from "react";
import { DEFAULT_SYSTEM, SYSTEMS, buildLine, buildStationLines } from "./lines.js";
import LinesTable from './components/LinesTable.jsx';
import BARTMap from './components/BARTMap.jsx';
import Stringline from './components/Stringline.jsx';

export default function App() {
  const [selectedSegment, setSelectedSegment] = useState();
  const [selectedLine, setSelectedLine] = useState();
  const [editingLine, setEditingLine] = useState();

  // the editable line configuration, and everything derived from it
  // (memoized so hovering the table doesn't rebuild the lines)
  const [system, setSystem] = useState(DEFAULT_SYSTEM);
  const [lineConfigs, setLineConfigs] = useState(SYSTEMS[DEFAULT_SYSTEM].lines);
  const lines = useMemo(() => lineConfigs.map(buildLine), [lineConfigs]);
  const stationLines = useMemo(() => buildStationLines(lines), [lines]);

  // load a system's lines, discarding any edits; close the chart, as its line may not exist there
  const changeSystem = key => {
    setSystem(key);
    setLineConfigs(SYSTEMS[key].lines);
    setEditingLine(undefined);
  };

  const updateLine = (index, changes) => {
    setLineConfigs(configs => {
      return configs.map((config, i) => { return i === index ? { ...config, ...changes } : config; });
    });
  };

  const toggleEditingLine = index => {
    setEditingLine(current => (current === index ? undefined : index));
  };

  return (
    <>
      <header>
        <h1><span aria-hidden="true">🚈</span> <a href="./">Dial-A-BART</a></h1>
      </header>
      <div id="lines">
        <div className="copy">
          <p>
            If you've ever wanted to see why BART's headways are the way they are
            or why trains only visit the outer edges of the system every fifteen
            minutes, this page should help you see why BART made those decisions
            and allow you to experiment with making your own schedules!
          </p>
          <p>
            Mousing over the line segment headers will highlight that segment's
            stations on the map, while mousing over the row headers will
            highlight that line. Clicking on the chart icon (📈) will show the
            stringline for that line.
          </p>
        </div>
        <hr />
        <LinesTable
          system={system}
          onSystemChange={changeSystem}
          lines={lines}
          selectedSegment={selectedSegment}
          selectedLine={selectedLine}
          onSegmentHover={setSelectedSegment}
          onLineHover={setSelectedLine}
          onLineClick={toggleEditingLine}
        />
      </div>
      <BARTMap
        lines={lines}
        stationLines={stationLines}
        selectedSegment={selectedSegment}
        selectedLine={selectedLine}
      />
      <Stringline
        editingLine={editingLine}
        lines={lines}
        stationLines={stationLines}
        onLineChange={changes => updateLine(editingLine, changes)}
      />
      <footer>
        Created by Bex Fortin. Copyright 2022-2026.
        Data from <a href="https://www.bart.gov/">BART</a> schedules as of November 2022.
        See source and provide feedback at{' '}
        <a href="https://github.com/cajunluke/dial-a-bart">github</a>.
      </footer>
    </>
  );
}
