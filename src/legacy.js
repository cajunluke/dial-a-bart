import { STATIONS } from './stations.js';
import { SEGMENTS, LINES, precomputeStations } from './lines.js';
import { drawMap, mapCanvasSize } from './draw/map.js';
import { drawStringline, stringlineCanvasSize } from './draw/stringline.js';

const buildTable = (linesArea, state, repaint, editingLineChanged) => {
  // build column groups
  const colgroup = linesArea.querySelectorAll("table colgroup")[0];
  
  // two unused header groups to start (these are the index and line color)
  colgroup.append(document.createElement("col"));
  colgroup.append(document.createElement("col"));
  
  // and one group for each of the segments
  // keep a reference to these for later lookup
  const colgroups = {};
  Object.keys(SEGMENTS).forEach(key => {
    const column = document.createElement("col");
    column.id = key;
    colgroup.append(column);
    
    colgroups[key] = column;
  });
  
  // build headers
  const thead = linesArea.querySelectorAll("table thead")[0];
  
  // top header; mostly static, but with the "line segments" colspan
  const topHeader = document.createElement("tr");
  {
    // in a block for scoping convenience
    
    let header = document.createElement("th");
    header.rowSpan = 2;
    header.style = "width: 4rem";
    topHeader.append(header);
    
    header = document.createElement("th");
    header.rowSpan = 2;
    header.textContent = "Line Color";
    header.style = "width: 6rem";
    topHeader.append(header);
    
    header = document.createElement("th");
    header.colSpan = Object.keys(SEGMENTS).length;
    header.style = "background: white;";
    header.textContent = "Line Segments";
    topHeader.append(header);
  }
  thead.append(topHeader);

  // subheader, one for each segment
  const subheader = document.createElement("tr");
  
  Object.entries(SEGMENTS).forEach(([key, { name }]) => {
    const anchor = document.createElement("a");
    anchor.textContent = key;
    anchor.title = name;
    
    const header = document.createElement("th");
    header.style = "font-size: .7em; width: 30px;";
    header.append(anchor);
    
    const colgroup = colgroups[key];
    
    header.onmouseover = event => {
      colgroup.className = "selectedColumn";
      header.className = "selectedColumn";
      
      state.selectedSegment = key;
      
      repaint();
    };
    
    header.onmouseout = event => {
      colgroup.className = "";
      header.className = "";
      
      state.selectedSegment = undefined;
      
      repaint();
    };
    
    subheader.append(header);
  });
  
  thead.append(subheader);
  
  // lines in table body
  const tableBody = linesArea.querySelectorAll("table tbody")[0];
  
  LINES.forEach((line, index) => {
    const row = document.createElement("tr");
    
    const icon = document.createElement("span");
    icon.setAttribute("aria-hidden", "true");
    icon.style = "padding-left: .25rem;";
    icon.textContent = "📈";
    
    const sequence = document.createElement("td");
    sequence.append(`${index+1} `, icon);
    sequence.style = "cursor: pointer;";
    
    sequence.onclick = event => {
      if(state.editingLine === index) {
        // if we're already selected, unselect
        state.editingLine = undefined;
      } else {
        state.editingLine = index;
      }
      
      editingLineChanged();
    };
    
    row.append(sequence);
    
    const color = document.createElement("td");
    color.textContent = line.name;
    color.style = `background: ${line.color}30;`;
    row.append(color);
    
    Object.keys(SEGMENTS).forEach(segment => {
      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.disabled = true;
      checkbox.checked = line.segments.includes(segment);
      
      const hasSegment = document.createElement("td");
      hasSegment.append(checkbox);
      
      row.append(hasSegment);
    });
    
    const mouseover = event => {
      row.style = `background: ${line.color}50;`;
      
      state.selectedLine = index;
      
      repaint();
    };
    
    sequence.onmouseover = mouseover;
    color.onmouseover = mouseover;
    
    const mouseout = event => {
      row.style = `background: unset;`;
      
      state.selectedLine = undefined;
      
      repaint();
    };
    
    sequence.onmouseout = mouseout;
    color.onmouseout = mouseout;
    
    tableBody.append(row);
  });
};

export function main(map, timings) {
  const state = {
    selectedSegment: undefined,
    selectedLine: undefined,
    editingLine: undefined,
  };
  
  map.width = mapCanvasSize.width;
  map.height = mapCanvasSize.height;
  
  const repaint = () => {
    drawMap(map, state);
  };
  
  const stringlineHeader = document.getElementById("stringlineHeader");
  stringlineHeader.style = `width: ${stringlineCanvasSize.width}px;`;
  
  const stringline = document.getElementById("stringline");
  stringline.width = stringlineCanvasSize.width;
  stringline.height = stringlineCanvasSize.height;
  
  const editingLineChanged = () => {
    const lineIndex = state.editingLine;
    
    if(lineIndex === undefined) {
      timings.style = "display: none;";
      return;
    }
  
    timings.style = "";
  
    const line = LINES[lineIndex];
    const terminals = [line.stations.at(0), line.stations.at(-1)]
      .map(station => STATIONS[station])
      .map(station => station.name)
      .sort()
      .join(" – ");
  
    stringlineHeader.querySelector("#lineID").innerText = `${line.name} Line   (${terminals})`;
    stringlineHeader.style = `background: ${line.color}50;`;
  
    drawStringline(stringline, lineIndex);
  };
  
  const linesArea = document.getElementById("lines");
  buildTable(linesArea, state, repaint, editingLineChanged);
  
  editingLineChanged();
  
  // draw in canvas
  repaint();
}

// examine the lines and build reasonable station lists
// NOTE: this won't work for DIY lines later, but it'll be fine now
precomputeStations();

