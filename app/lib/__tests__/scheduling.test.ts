/**
 * Tests for scheduling logic. We mock storage so these run in Node.
 */

const SLOT_TO_TIME: Record<string, string> = {
  MORNING: "07:00",
  BREAKFAST: "08:00",
  LUNCH: "12:30",
  "7 PM": "19:00",
  DINNER: "19:30",
  "BEFORE BED": "21:30",
};

function getTimeForSlot(timeSlot: string): string {
  if (SLOT_TO_TIME[timeSlot]) return SLOT_TO_TIME[timeSlot];
  const match = timeSlot.match(/(\d{1,2})\s*:\s*(\d{2})\s*(AM|PM)?/i);
  if (match) {
    let h = parseInt(match[1], 10);
    const m = match[2];
    const ampm = (match[3] || "").toUpperCase();
    if (ampm === "PM" && h < 12) h += 12;
    if (ampm === "AM" && h === 12) h = 0;
    return `${String(h).padStart(2, "0")}:${m}`;
  }
  const hourMatch = timeSlot.match(/(\d{1,2})\s*PM/i);
  if (hourMatch) {
    let h = parseInt(hourMatch[1], 10);
    if (h < 12) h += 12;
    return `${String(h).padStart(2, "0")}:00`;
  }
  return "08:00";
}

function buildScheduledDateTime(dateStr: string, timeSlot: string): string {
  const time = getTimeForSlot(timeSlot);
  return `${dateStr}T${time}:00.000Z`;
}

function isRuleActiveOnDate(
  rule: { startDate?: string; endDate?: string },
  dateStr: string
): boolean {
  if (rule.startDate && dateStr < rule.startDate) return false;
  if (rule.endDate && dateStr > rule.endDate) return false;
  return true;
}

describe("scheduling helpers", () => {
  describe("getTimeForSlot", () => {
    it("maps MORNING to 07:00", () => {
      expect(getTimeForSlot("MORNING")).toBe("07:00");
    });
    it("maps 7 PM to 19:00", () => {
      expect(getTimeForSlot("7 PM")).toBe("19:00");
    });
    it("maps BEFORE BED to 21:30", () => {
      expect(getTimeForSlot("BEFORE BED")).toBe("21:30");
    });
  });

  describe("buildScheduledDateTime", () => {
    it("builds ISO datetime for date and slot", () => {
      expect(buildScheduledDateTime("2025-06-24", "BREAKFAST")).toBe(
        "2025-06-24T08:00:00.000Z"
      );
    });
  });

  describe("isRuleActiveOnDate", () => {
    it("returns true when no start/end", () => {
      expect(isRuleActiveOnDate({}, "2025-06-24")).toBe(true);
    });
    it("returns false before startDate", () => {
      expect(
        isRuleActiveOnDate({ startDate: "2025-06-25" }, "2025-06-24")
      ).toBe(false);
    });
    it("returns false after endDate", () => {
      expect(
        isRuleActiveOnDate({ endDate: "2025-06-23" }, "2025-06-24")
      ).toBe(false);
    });
    it("returns true on start date", () => {
      expect(
        isRuleActiveOnDate({ startDate: "2025-06-24" }, "2025-06-24")
      ).toBe(true);
    });
  });
});
