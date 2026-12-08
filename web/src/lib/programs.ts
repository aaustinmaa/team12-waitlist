// When the clinic's free community programs for waiting families run, so the
// wait estimate's time bar can show the next sessions a family could join.
// The programs are examples made up for the prototype (see wait.example).

import { parseDay } from "./dates";

export type ProgramKey = "playTalk" | "screens" | "coffee";

type Rule = { every: "week"; weekday: number } | { every: "month"; nth: 1; weekday: number };

/** Weekdays as in Date.getUTCDay(): 0 Sunday ... 6 Saturday. Must match the times in wait.* in every language. */
export const PROGRAM_RULES: Record<ProgramKey, Rule> = {
  playTalk: { every: "week", weekday: 6 },
  screens: { every: "month", nth: 1, weekday: 2 },
  coffee: { every: "week", weekday: 3 },
};

export interface Session {
  key: ProgramKey;
  /** YYYY-MM-DD */
  on: string;
  /** weekly programs only show their next session; it repeats every week */
  weekly: boolean;
}

const iso = (d: Date) => d.toISOString().slice(0, 10);
const DAY = 86_400_000;

/**
 * Sessions from `from` (inclusive) up to `weeks` weeks later: the next one of
 * each weekly program, and every monthly one in that window. Oldest first.
 */
export function upcomingSessions(from: string, weeks: number): Session[] {
  const start = parseDay(from).getTime();
  const end = start + weeks * 7 * DAY;
  const out: Session[] = [];
  for (const [key, rule] of Object.entries(PROGRAM_RULES) as [ProgramKey, Rule][]) {
    if (rule.every === "week") {
      const d = new Date(start);
      while (d.getUTCDay() !== rule.weekday) d.setTime(d.getTime() + DAY);
      if (d.getTime() <= end) out.push({ key, on: iso(d), weekly: true });
    } else {
      const s = new Date(start);
      for (let m = 0; m < 24; m++) {
        const first = new Date(Date.UTC(s.getUTCFullYear(), s.getUTCMonth() + m, 1));
        while (first.getUTCDay() !== rule.weekday) first.setTime(first.getTime() + DAY);
        if (first.getTime() > end) break;
        if (first.getTime() >= start) out.push({ key, on: iso(first), weekly: false });
      }
    }
  }
  return out.sort((a, b) => a.on.localeCompare(b.on));
}
