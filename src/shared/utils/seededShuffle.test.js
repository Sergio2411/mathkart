import { describe, it, expect } from "vitest";
import { seededShuffle, hashString } from "./seededShuffle";

describe("seededShuffle", () => {
  it("returns empty array for empty or nullish options", () => {
    expect(seededShuffle([], 42)).toEqual([]);
    expect(seededShuffle(null, 42)).toEqual([]);
  });

  it("produces deterministic output for the same seed", () => {
    const options = ["A", "B", "C", "D"];
    const first = seededShuffle(options, 12345);
    const second = seededShuffle(options, 12345);
    expect(first).toEqual(second);
    expect(first.map((o) => o.text).sort()).toEqual(["A", "B", "C", "D"]);
    expect(first.map((o) => o.originalIndex).sort()).toEqual([0, 1, 2, 3]);
  });

  it("hashes strings deterministically", () => {
    expect(hashString("pregunta 1")).toBe(hashString("pregunta 1"));
    expect(hashString("pregunta 1")).not.toBe(hashString("pregunta 2"));
  });
});
