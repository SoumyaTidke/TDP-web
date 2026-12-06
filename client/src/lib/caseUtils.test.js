import { describe, expect, it } from "vitest";
import { addDays, deadlineInfo, fmtDate } from "./caseUtils";

const DAY = 86400000;
const ago = (d) => new Date(Date.now() - d * DAY).toISOString();

describe("deadlineInfo", () => {
  it("has no deadline for cases that are not Sent", () => {
    expect(deadlineInfo({ status: "Draft", sentAt: null })).toBeNull();
    expect(deadlineInfo({ status: "Resolved", sentAt: ago(5) })).toBeNull();
  });

  it("has no deadline when the sent date is missing", () => {
    expect(deadlineInfo({ status: "Sent", sentAt: null })).toBeNull();
  });

  it("counts the days left in the one-month window", () => {
    expect(deadlineInfo({ status: "Sent", sentAt: ago(10) }).days).toBe(20);
  });

  it("goes negative once the month has passed", () => {
    expect(deadlineInfo({ status: "Sent", sentAt: ago(35) }).days).toBe(-5);
  });
});

describe("addDays", () => {
  it("adds whole days", () => {
    expect(addDays("2026-01-01T00:00:00.000Z", 30)).toBe("2026-01-31T00:00:00.000Z");
  });
});

describe("fmtDate", () => {
  it("shows a dash for a missing date", () => {
    expect(fmtDate(null)).toBe("-");
  });
});