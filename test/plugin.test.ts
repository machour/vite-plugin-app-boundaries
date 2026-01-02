import { describe, it, expect } from "vitest";
import { build } from "vite";
import { enforceAppBoundaries } from "../src";

describe("vite-plugin-app-boundaries", () => {
  it("throws on cross-app import", async () => {
    await expect(() =>
      build({
        root: __dirname + "/fixtures",
        logLevel: "silent",
        plugins: [
          enforceAppBoundaries({
            root: __dirname + "/fixtures",
            apps: {
              Front: { path: "Front" },
              Pro: { path: "Pro" },
            },
          }),
        ],
      })
    ).rejects.toThrow();
  });
});
