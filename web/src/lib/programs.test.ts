import { describe, expect, it } from "vitest";
import { upcomingSessions } from "./programs";

describe("program sessions on the estimate's time bar", () => {
  it("gives the next weekly sessions and every first Tuesday in the window", () => {
    // 2026-11-13 is a Friday.
    const s = upcomingSessions("2026-11-13", 12);
    expect(s.filter((x) => x.key === "playTalk")).toEqual([{ key: "playTalk", on: "2026-11-14", weekly: true }]);
    expect(s.filter((x) => x.key === "coffee")).toEqual([{ key: "coffee", on: "2026-11-18", weekly: true }]);
    expect(s.filter((x) => x.key === "screens").map((x) => x.on)).toEqual(["2026-12-01", "2027-01-05", "2027-02-02"]);
    expect(s.map((x) => x.on)).toEqual([...s.map((x) => x.on)].sort());
  });

  it("counts a session on the first day itself", () => {
    expect(upcomingSessions("2026-11-14", 1).find((x) => x.key === "playTalk")!.on).toBe("2026-11-14");
  });
});
