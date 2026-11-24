import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  dedupeWrite,
  canSubmitAnswer,
  canWriteGeneral,
} from "./clientRateLimiter";

describe("clientRateLimiter", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("deduplicates repeated writes within cooldown and allows after cooldown", () => {
    expect(dedupeWrite("op_1", 1000)).toBe(true);
    expect(dedupeWrite("op_1", 1000)).toBe(false);

    vi.advanceTimersByTime(1001);
    expect(dedupeWrite("op_1", 1000)).toBe(true);
  });

  it("blocks rapid duplicate answers for the same player and question", () => {
    expect(canSubmitAnswer("p1", 0)).toBe(true);
    expect(canSubmitAnswer("p1", 0)).toBe(false);
  });

  it("allows general writes up to burst limit and blocks duplicates", () => {
    expect(canWriteGeneral("sync_1")).toBe(true);
    expect(canWriteGeneral("sync_1")).toBe(false);
  });
});
