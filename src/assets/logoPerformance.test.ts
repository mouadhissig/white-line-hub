import { describe, expect, it } from "vitest";
import logo from "./white-line-logo-white.webp.asset.json";

describe("homepage critical image budget", () => {
  it("keeps the shared hero/navigation logo below 50 KB", () => {
    // The former 418,945-byte PNG delayed the homepage's largest paint.
    // Check the immutable uploaded asset's measured size, not a mocked image.
    expect(logo.size).toBeGreaterThan(0);
    expect(logo.size).toBeLessThan(50_000);
  });
});