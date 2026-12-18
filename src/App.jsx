import { useState } from 'react';
import LinesTable from './components/LinesTable.jsx';
import BARTMap from './components/BARTMap.jsx';
import Stringline from './components/Stringline.jsx';

export default function App() {
  const [selectedSegment, setSelectedSegment] = useState();
  const [selectedLine, setSelectedLine] = useState();
  const [editingLine, setEditingLine] = useState();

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
          selectedSegment={selectedSegment}
          selectedLine={selectedLine}
          onSegmentHover={setSelectedSegment}
          onLineHover={setSelectedLine}
          onLineClick={toggleEditingLine}
        />
      </div>
      <BARTMap selectedSegment={selectedSegment} selectedLine={selectedLine} />
      <Stringline editingLine={editingLine} />
      <footer>
        Created by Bex Fortin. Copyright 2022-2026.
        Data from <a href="https://www.bart.gov/">BART</a> schedules as of November 2022.
        See source and provide feedback at{' '}
        <a href="https://github.com/cajunluke/dial-a-bart">github</a>.
      </footer>
    </>
  );
}
