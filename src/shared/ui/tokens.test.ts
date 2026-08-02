import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const readToken = (css: string, name: string): string => {
  const match = css.match(new RegExp(`${name}:\\s*(#[0-9a-fA-F]{6})`));
  if (!match?.[1]) throw new Error(`token ${name} not found`);
  return match[1];
};

// WCAG 2.1 relative luminance + contrast ratio.
const linear = (value: number): number => {
  const channel = value / 255;
  return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
};

const luminance = (hex: string): number =>
  0.2126 * linear(Number.parseInt(hex.slice(1, 3), 16)) +
  0.7152 * linear(Number.parseInt(hex.slice(3, 5), 16)) +
  0.0722 * linear(Number.parseInt(hex.slice(5, 7), 16));

const contrast = (a: string, b: string): number => {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
};

describe("token contrast (WCAG AA)", () => {
  const css = readFileSync(resolve(import.meta.dirname, "tokens.css"), "utf8");

  it("--text-faint reaches at least 4.5:1 on --surface", () => {
    expect(
      contrast(readToken(css, "--text-faint"), readToken(css, "--surface")),
    ).toBeGreaterThanOrEqual(4.5);
  });

  it("--text-muted keeps its passing contrast on --surface", () => {
    expect(
      contrast(readToken(css, "--text-muted"), readToken(css, "--surface")),
    ).toBeGreaterThanOrEqual(4.5);
  });
});
