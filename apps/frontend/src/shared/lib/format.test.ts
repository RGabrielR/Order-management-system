import { formatCurrency } from "@/src/shared/lib/format";

describe("formatCurrency", () => {
  it("formats numbers in currency", () => {
    expect(formatCurrency(10)).toContain("10");
  });

  it("returns hyphen for undefined", () => {
    expect(formatCurrency(undefined)).toBe("-");
  });
});

