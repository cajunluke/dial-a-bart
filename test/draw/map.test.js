import { describe, expect, test } from "vitest";
import { stationAt, stationPosition } from "../../src/draw/map.js";
import { STATIONS } from "../../src/stations.js";

describe("stationAt", () => {
  test.each(Object.keys(STATIONS))("finds %s at its dot", code => {
    expect(stationAt(stationPosition(code))).toBe(code);
  });

  // these stations are close enough together that their labels overlap
  test.each(["embr", "mont", "powl", "civc"])("finds %s at its label", code => {
    const { label } = stationPosition(code);
    // the middle of the text: `label` is the left end of its baseline
    expect(stationAt({ x: label.x + 12, y: label.y - 4 })).toBe(code);
  });

  test("finds nothing away from the stations", () => {
    expect(stationAt({ x: 5, y: 5 })).toBeUndefined();
  });
});
