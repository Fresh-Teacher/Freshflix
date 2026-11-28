import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const manifest = JSON.parse(readFileSync("public/manifest.webmanifest", "utf8"));

describe("Freshflix home-screen app", () => {
  it("installs under the Freshflix name", () => {
    expect(manifest.name).toBe("Freshflix");
    expect(manifest.short_name).toBe("Freshflix");
    expect(manifest.display).toBe("standalone");
    expect(manifest.start_url).toBe("/");
  });

  it("includes valid PNG app icons at their advertised dimensions", () => {
    for (const icon of manifest.icons as { src: string; sizes: string }[]) {
      const bytes = readFileSync(`public${icon.src}`);
      expect(bytes.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
      expect(`${bytes.readUInt32BE(16)}x${bytes.readUInt32BE(20)}`).toBe(icon.sizes);
    }
    expect(manifest.icons.map((icon: { sizes: string }) => icon.sizes)).toEqual(["192x192", "512x512"]);
  });
});