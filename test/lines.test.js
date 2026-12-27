import { describe, expect, test } from "vitest";
import { SYSTEMS, buildLine, findTouchingStations } from "../src/lines.js";

const findLine = name => SYSTEMS.MODERN_2022.lines.find(line => line.name === name);
const stationsOf = name => buildLine(findLine(name)).stations;

describe("findTouchingStations", () => {
  test.each(["Green", "Orange", "Blue"])("Beige touches %s at cols, from either side", name => {
    expect(findTouchingStations(stationsOf("Beige"), stationsOf(name))).toEqual(["cols"]);
    expect(findTouchingStations(stationsOf(name), stationsOf("Beige"))).toEqual(["cols"]);
  });

  test("interlined lines don't touch", () => {
    expect(findTouchingStations(stationsOf("Green"), stationsOf("Blue"))).toEqual([]);
  });

  test("lines with no stations in common don't touch", () => {
    expect(findTouchingStations(stationsOf("Beige"), stationsOf("Red"))).toEqual([]);
  });

  test("a line cut short at another line's station touches it there", () => {
    const yellow = stationsOf("Yellow");
    const shortYellow = yellow.slice(0, yellow.indexOf("mcar") + 1);
    expect(findTouchingStations(shortYellow, stationsOf("Red"))).toEqual(["mcar"]);
  });
});
