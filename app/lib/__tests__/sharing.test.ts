/**
 * Tests for sharing (export/import and encode/decode). Uses in-memory validation only.
 */
import { importData, decodeShareUrl } from "../sharing";

describe("sharing", () => {
  describe("importData", () => {
    it("returns error for invalid JSON", () => {
      const result = importData("not json", "replace");
      expect(result.success).toBe(false);
      expect(result.error).toBe("Invalid JSON");
    });

    it("returns error for non-object", () => {
      const result = importData("42", "replace");
      expect(result.success).toBe(false);
    });

    it("accepts valid payload and returns success", () => {
      const payload = {
        version: 1,
        exportedAt: new Date().toISOString(),
        medications: [
          {
            id: "m1",
            name: "Test Med",
            dosage: "1 Tablet",
          },
        ],
        scheduleRules: [
          {
            id: "r1",
            medicationId: "m1",
            timeSlot: "MORNING",
          },
        ],
        doseEvents: [],
        scheduleMeta: { effectiveFrom: "2025-06-24" },
      };
      const result = importData(JSON.stringify(payload), "replace");
      expect(result.success).toBe(true);
    });
  });

  describe("encodeShareUrl / decodeShareUrl", () => {
    it("round-trips payload", () => {
      const payload = {
        version: 1,
        exportedAt: new Date().toISOString(),
        medications: [{ id: "m1", name: "A", dosage: "1" }],
        scheduleRules: [{ id: "r1", medicationId: "m1", timeSlot: "MORNING" }],
        doseEvents: [],
        scheduleMeta: null,
      };
      const encoded = btoa(encodeURIComponent(JSON.stringify(payload)));
      const decoded = decodeShareUrl(encoded);
      expect(decoded).not.toBeNull();
      expect(decoded && decoded.medications).toHaveLength(1);
      expect(decoded && decoded.medications[0].name).toBe("A");
    });

    it("decodeShareUrl returns null for invalid base64", () => {
      expect(decodeShareUrl("!!!")).toBeNull();
    });
  });
});
