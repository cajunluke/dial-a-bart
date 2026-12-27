import { describe, expect, test } from "vitest";
import { DIRECTIONS, stepDirection } from "../src/directions.js";

describe("stepDirection", () => {
  test("steps from forward to both", () => {
    expect(stepDirection(DIRECTIONS.FORWARD, 1)).toBe(DIRECTIONS.BOTH);
  });
  
  test("steps from both to reverse", () => {
    expect(stepDirection(DIRECTIONS.BOTH, 1)).toBe(DIRECTIONS.REVERSE);
  });
  
  test("steps from reverse to forward", () => {
    expect(stepDirection(DIRECTIONS.REVERSE, 1)).toBe(DIRECTIONS.FORWARD);
  });
  
  test("steps backward from forward to reverse", () => {
    expect(stepDirection(DIRECTIONS.FORWARD, -1)).toBe(DIRECTIONS.REVERSE);
  });
  
  test("steps backward from both to forward", () => {
    expect(stepDirection(DIRECTIONS.BOTH, -1)).toBe(DIRECTIONS.FORWARD);
  });
  
  test("steps backward from reverse to both", () => {
    expect(stepDirection(DIRECTIONS.REVERSE, -1)).toBe(DIRECTIONS.BOTH);
  });
});
