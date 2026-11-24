import { describe, it, expect } from "vitest";
import {
  getAccumulatedTime,
  getEffectiveBossTime,
  checkHasFinished,
  getRPGPoints,
  sortFinishedPlayers,
} from "./clientResultHelpers";

describe("clientResultHelpers", () => {
  describe("getAccumulatedTime", () => {
    it("computes difference in seconds between start and finish", () => {
      const p = {
        racing_started_at: { seconds: 100 },
        racing_finished_at: { seconds: 145 },
      };
      expect(getAccumulatedTime(p)).toBe(45);
    });

    it("falls back to racing_last_correct_at when racing_finished_at is absent", () => {
      const p = {
        racing_started_at: { seconds: 100 },
        racing_last_correct_at: { seconds: 130 },
      };
      expect(getAccumulatedTime(p)).toBe(30);
    });

    it("returns 999999 when timestamps are missing", () => {
      expect(getAccumulatedTime({})).toBe(999999);
    });
  });

  describe("getEffectiveBossTime", () => {
    it("uses rhythm_total_time in BOSS_RHYTHM mode", () => {
      expect(
        getEffectiveBossTime({ rhythm_total_time: 1234 }, "BOSS_RHYTHM"),
      ).toBe(1234);
      expect(getEffectiveBossTime({}, "BOSS_RHYTHM")).toBe(3600 * 1000);
    });

    it("converts accumulated seconds to ms in standard boss mode", () => {
      const p = {
        racing_started_at: { seconds: 10 },
        racing_finished_at: { seconds: 35 },
      };
      expect(getEffectiveBossTime(p, "BOSS")).toBe(25000);
    });
  });

  describe("checkHasFinished", () => {
    it("checks racing_progress against totalQuestions for boss and racing", () => {
      expect(
        checkHasFinished({ racing_progress: 5 }, true, false, false, 5),
      ).toBe(true);
      expect(
        checkHasFinished({ racing_progress: 4 }, true, false, false, 5),
      ).toBe(false);
      expect(
        checkHasFinished({ racing_progress: 5 }, false, false, true, 5),
      ).toBe(true);
      expect(
        checkHasFinished({ racing_progress: 0 }, false, true, false, 5),
      ).toBe(true);
    });
  });

  describe("getRPGPoints", () => {
    it("calculates boss RPG points", () => {
      expect(getRPGPoints({ racing_progress: 4 }, false, true, false)).toEqual({
        int: 0,
        vel: 0,
        prec: 10,
        str: 20,
      });
    });

    it("calculates dictado RPG points", () => {
      expect(
        getRPGPoints({ dictado_total_score: 7 }, false, false, true),
      ).toEqual({
        int: 14,
        vel: 0,
        prec: 0,
        str: 0,
      });
    });
  });

  describe("sortFinishedPlayers", () => {
    it("places finished players before unfinished players in racing", () => {
      const players = [
        { nickname: "Beto", racing_progress: 2 },
        {
          nickname: "Ana",
          racing_progress: 5,
          racing_started_at: { seconds: 10 },
          racing_finished_at: { seconds: 30 },
        },
      ];
      const sorted = sortFinishedPlayers(players, {
        isBoss: false,
        isDictado: false,
        isRacing: true,
        sortMode: "DEFAULT",
        totalQuestions: 5,
        mode: "RACING",
      });
      expect(sorted.map((p) => p.nickname)).toEqual(["Ana", "Beto"]);
    });

    it("sorts alphabetically when sortMode is ALPHA", () => {
      const players = [{ nickname: "Carlos" }, { nickname: "Ana" }];
      const sorted = sortFinishedPlayers(players, {
        isBoss: false,
        isDictado: false,
        isRacing: false,
        sortMode: "ALPHA",
        totalQuestions: 5,
        mode: "RHYTHM",
      });
      expect(sorted.map((p) => p.nickname)).toEqual(["Ana", "Carlos"]);
    });
  });
});
