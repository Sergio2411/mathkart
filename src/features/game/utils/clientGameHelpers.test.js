import { describe, it, expect } from "vitest";
import {
  formatTime,
  formatRhythmTime,
  formatAccumulatedTime,
  buildQuestionQueue,
  isServerPenaltyActive,
} from "./clientGameHelpers";

describe("clientGameHelpers", () => {
  it("formats countdown seconds as MM:SS", () => {
    expect(formatTime(null)).toBeNull();
    expect(formatTime(0)).toBe("00:00");
    expect(formatTime(75)).toBe("01:15");
  });

  it("formats rhythm time in ms", () => {
    expect(formatRhythmTime(null)).toBe("--");
    expect(formatRhythmTime(65000)).toBe("1m 5s");
  });

  it("formats accumulated time and handles sentinel values", () => {
    expect(formatAccumulatedTime(null)).toBe("--");
    expect(formatAccumulatedTime(0)).toBe("--");
    expect(formatAccumulatedTime(999999)).toBe("--");
    expect(formatAccumulatedTime(125)).toBe("2m 5s");
  });

  it("builds question queue from existing array or remaining range", () => {
    expect(buildQuestionQueue([2, 4, 1], 0, 5)).toEqual([2, 4, 1]);
    expect(buildQuestionQueue(null, 2, 5)).toEqual([2, 3, 4]);
    expect(buildQuestionQueue([], 5, 5)).toEqual([]);
  });

  it("evaluates active server penalty with 8s cap", () => {
    const now = 100000;
    const getTs = (v) => v;
    expect(
      isServerPenaltyActive(
        { penalty_start_at: 96000, penalty_duration_ms: 15000 },
        "RACING",
        getTs,
        now,
      ),
    ).toBe(true);
    expect(
      isServerPenaltyActive(
        { penalty_start_at: 90000, penalty_duration_ms: 15000 },
        "RACING",
        getTs,
        now,
      ),
    ).toBe(false);
    expect(
      isServerPenaltyActive(
        { penalty_start_at: 96000, penalty_duration_ms: 5000 },
        "BOSS",
        getTs,
        now,
      ),
    ).toBe(false);
  });
});
