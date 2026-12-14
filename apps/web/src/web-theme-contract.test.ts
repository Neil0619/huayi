// @vitest-environment node

import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

const styles = readFileSync("apps/web/src/styles.css", "utf8");

const appearances = ["moon", "silver", "champagne", "porcelain", "obsidian"] as const;
const semanticTokens = [
  "surface-canvas-solid",
  "surface-canvas",
  "surface-glass",
  "surface-glass-strong",
  "surface-glass-soft",
  "surface-inner",
  "surface-input",
  "surface-hover",
  "surface-danger",
  "text-primary",
  "text-secondary",
  "text-muted",
  "text-danger",
  "text-on-action",
  "accent",
  "accent-soft",
  "action",
  "action-hover",
  "border-glass",
  "border-inner",
  "border-strong",
  "focus-ring",
  "pos-fill",
  "pos-text",
  "highlight-fill",
  "highlight-border",
  "highlight-text",
  "upgrade-fill",
  "upgrade-border",
  "upgrade-text",
  "shadow-glass",
  "shadow-control",
] as const;

function themeBlock(appearance: (typeof appearances)[number]): string {
  const match = new RegExp(
    `:root\\[data-appearance=["']${appearance}["']\\]\\s*\\{([\\s\\S]*?)\\n\\}`,
    "u",
  ).exec(styles);
  if (match?.[1] === undefined) throw new Error(`Missing ${appearance} theme block.`);
  return match[1];
}

function customProperties(block: string): Map<string, string> {
  return new Map(
    Array.from(block.matchAll(/^\s*(--[a-z0-9-]+):\s*([^;]+);/gimu), ([, name, value]) => {
      if (name === undefined || value === undefined) throw new Error("Invalid theme token.");
      return [name, value.trim()];
    }),
  );
}

describe("Web appearance theme contract", () => {
  it("keeps every appearance on the same semantic registry", () => {
    const expected = semanticTokens.map((token) => `--${token}`).sort();

    for (const appearance of appearances) {
      expect([...customProperties(themeBlock(appearance)).keys()].sort(), appearance).toEqual(
        expected,
      );
    }
  });

  it("locks the approved celadon moon, pure silver, and obsidian night action colors", () => {
    expect(customProperties(themeBlock("moon")).get("--action")).toBe("#1f4738");
    expect(customProperties(themeBlock("silver")).get("--action")).toBe("#181d25");
    expect(customProperties(themeBlock("obsidian")).get("--action")).toBe("#7da6ff");
  });

  it("keeps silver as the pre-mount and CSS fallback appearance", () => {
    expect(styles).toContain("/* Default appearance: silver / 素白凝光 */");
    expect(styles).toMatch(/:root\s*\{[\s\S]*?--action:\s*#181d25;/u);
  });

  it("provides readable solid and forced-color glass fallbacks", () => {
    expect(styles).toContain("@supports not (backdrop-filter: blur(1px))");
    expect(styles).toContain("@media (forced-colors: active)");
  });
});
