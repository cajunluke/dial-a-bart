import { SEGMENTS } from '../lines.js';

const segmentKeys = Object.keys(SEGMENTS);

export default function LinesTable({ lines, selectedSegment, selectedLine, onSegmentHover, onLineHover, onLineClick }) {
  return (
    <table>
      <colgroup>
        <col />
        <col />
        {segmentKeys.map(key => (
          <col key={key} id={key} className={selectedSegment === key ? 'selectedColumn' : undefined} />
        ))}
      </colgroup>
      <thead>
        <tr>
          <th rowSpan={2} style={{ width: '4rem' }}></th>
          <th rowSpan={2} style={{ width: '6rem' }}>Line Color</th>
          <th colSpan={segmentKeys.length} style={{ background: 'white' }}>Line Segments</th>
        </tr>
        <tr>
          {Object.entries(SEGMENTS).map(([key, { name }]) => (
            <th
              key={key}
              className={selectedSegment === key ? 'selectedColumn' : undefined}
              style={{ fontSize: '.7em', width: '30px' }}
              title={name}
              onMouseOver={() => onSegmentHover(key)}
              onMouseOut={() => onSegmentHover(undefined)}
            >
              {key}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {lines.map((line, index) => {
          const hover = {
            onMouseOver: () => onLineHover(index),
            onMouseOut: () => onLineHover(undefined),
          };

          return (
            <tr key={line.name} style={{ background: selectedLine === index ? `${line.color}50` : undefined }}>
              <td style={{ cursor: 'pointer' }} onClick={() => onLineClick(index)} {...hover}>
                {`${index + 1} `}
                <span aria-hidden="true" style={{ paddingLeft: '.25rem' }}>📈</span>
              </td>
              <td style={{ background: `${line.color}30` }} {...hover}>{line.name}</td>
              {segmentKeys.map(segment => (
                <td key={segment}>
                  <input type="checkbox" disabled checked={line.segments.includes(segment)} />
                </td>
              ))}
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
