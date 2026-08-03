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

/*
 * Both grounds, not one.
 *
 * This suite used to measure everything against `--surface`, the panel stock, and passed.
 * But the tree canvas is `--washi`, which is darker, and that is where most of these colours
 * are actually seen. The gap was real, not theoretical: `--text-muted` measured 4.61 against
 * the panel and 4.16 against the paper, so the build stayed green while the pair on screen
 * failed 1.4.3. An accessibility review caught it by doing the arithmetic the test skipped.
 */
const GROUNDS = ["--surface", "--washi"] as const;

/** 1.4.3: text needs 4.5:1. 1.4.11: graphics and UI component boundaries need 3:1. */
const TEXT_MIN = 4.5;
const GRAPHIC_MIN = 3;

describe("token contrast (WCAG AA)", () => {
  const css = readFileSync(resolve(import.meta.dirname, "tokens.css"), "utf8");
  const on = (token: string, ground: string): number =>
    contrast(readToken(css, token), readToken(css, ground));

  describe.each(GROUNDS)("on %s", (ground) => {
    it.each(["--text-muted", "--text-faint", "--sumi"])(
      `%s reaches ${TEXT_MIN} to 1 as text`,
      (token) => {
        expect(on(token, ground)).toBeGreaterThanOrEqual(TEXT_MIN);
      },
    );

    /*
     * --usu draws the edges and the plate frames. Those are not decoration: the edges ARE the
     * prerequisite graph, and a frame is the visible boundary of a `role="button"`, so 1.4.11
     * applies to both. It sat at 1.95 against the paper until this test started asking.
     */
    it(`--usu reaches ${GRAPHIC_MIN} to 1 as a graphic`, () => {
      expect(on("--usu", ground)).toBeGreaterThanOrEqual(GRAPHIC_MIN);
    });

    /*
     * Copper only ever draws a stroke — a plate frame and a panel border — so it owes the
     * graphic threshold. Brass and vermilion also FILL text: brass fills the glyph of a
     * milestone or challenge plate, vermilion fills the 済 seal, so both owe the text one.
     * Splitting them by how they are actually used is the point; a single blanket threshold
     * would either wave copper through on a technicality or fail brass for the wrong reason.
     */
    it(`--rokusho reaches ${GRAPHIC_MIN} to 1 as a stroke`, () => {
      expect(on("--rokusho", ground)).toBeGreaterThanOrEqual(GRAPHIC_MIN);
    });

    it.each(["--kin", "--shu"])(`%s reaches ${TEXT_MIN} to 1 where it fills a glyph`, (token) => {
      expect(on(token, ground)).toBeGreaterThanOrEqual(TEXT_MIN);
    });
  });
});
