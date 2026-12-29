import { formatCurrency } from "@/src/shared/lib/format";

describe("formatCurrency", () => {
  it("formats numbers in currency", () => {
    expect(formatCurrency(10)).toContain("10");
  });

  it("says when there is no price", () => {
    expect(formatCurrency(undefined)).toBe("Sin precio");
  });
});

