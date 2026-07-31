import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, rmdirSync, unlinkSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { describe, expect, it } from "vitest";

type LintResult = {
  readonly status: number | null;
  readonly output: string;
};

const lintFixture = (source: string, filePath: string): LintResult => {
  const input = `${source.replace(/^ {6}/gm, "").trim()}\n`;
  const fixturePath = resolve(process.cwd(), filePath);
  const fixtureDirectory = dirname(fixturePath);
  const createdDirectory = !existsSync(fixtureDirectory);
  mkdirSync(fixtureDirectory, { recursive: true });
  writeFileSync(fixturePath, input);
  try {
    const result = spawnSync("bunx", ["biome", "lint", "--config-path", "biome.json", filePath], {
      cwd: process.cwd(),
      encoding: "utf8",
    });
    return { status: result.status, output: `${result.stdout}${result.stderr}` };
  } finally {
    unlinkSync(fixturePath);
    if (createdDirectory) rmdirSync(fixtureDirectory);
  }
};

const expectRejected = (source: string, filePath: string): void => {
  const result = lintFixture(source, filePath);
  expect(result.status).not.toBe(0);
  expect(result.output).toContain("Content acceptance boundary");
};

describe("content-acceptance import boundaries", () => {
  it.each([
    ["React", 'import React from "react";\nexport { React };'],
    [
      "progress",
      'import type { Progress } from "../../progress/index.js";\nexport type Fixture = Progress;',
    ],
    [
      "recommendation",
      'import type { Recommendation } from "../../recommendation/index.js";\nexport type Fixture = Recommendation;',
    ],
    [
      "presentation",
      'import type { ItemNode } from "../../learning-tree/presentation/ItemNode.js";\nexport type Fixture = ItemNode;',
    ],
    [
      "data",
      'import type { Area } from "../../areas/english/content/phase-01.js";\nexport type Fixture = Area;',
    ],
    [
      "systemClock",
      'import { systemClock } from "../../shared/clock.js";\nexport const fixture = systemClock.now;',
    ],
    [
      "deep knowledge-space",
      'import type { Item } from "../../knowledge-space/domain/types.js";\nexport type Fixture = Item;',
    ],
  ])("rejects %s imports into the domain", (_name, source) => {
    expectRejected(source, "src/content-acceptance/domain/__boundary_fixture__.ts");
  });

  it("allows the public knowledge-space API and Clock type in the domain", () => {
    const source = `
      import type { Area } from "../../knowledge-space/index.js";
      import type { Clock } from "../../shared/clock.js";
      export type Fixture = { area: Area; clock: Clock };
    `;
    const result = lintFixture(source, "src/content-acceptance/domain/__boundary_fixture__.ts");
    expect(result.status).toBe(0);
    const nestedPath = "src/content-acceptance/domain/nested/__boundary_fixture__.ts";
    expectRejected(
      'import { systemClock } from "../../../shared/clock.js";\nexport { systemClock };',
      nestedPath,
    );
  });

  it("allows public APIs in area acceptance data", () => {
    const source = `
      import type { AcceptanceBundle } from "../../../content-acceptance/index.js";
      import { itemId } from "../../../knowledge-space/index.js";
      import { ENGLISH } from "../index.js";
      export const fixture = [ENGLISH.id, itemId("fixture")] as const;
      export type Bundle = AcceptanceBundle;
    `;
    const result = lintFixture(source, "src/areas/english/acceptance/__boundary_fixture__.ts");
    expect(result.status).toBe(0);
  });

  it("rejects flat and nested area boundary bypasses", () => {
    const flatPath = "src/areas/english/acceptance/__boundary_fixture__.ts";
    expectRejected(
      'import type { Item } from "../../../knowledge-space/domain/types.js";\nexport type Fixture = Item;',
      flatPath,
    );
    expectRejected(
      'import { systemClock } from "../../../shared/clock.js";\nexport { systemClock };',
      flatPath,
    );
    const nestedPath = "src/areas/english/acceptance/nested/__boundary_fixture__.ts";
    expectRejected(
      'import { systemClock } from "../../../../shared/clock.js";\nexport { systemClock };',
      nestedPath,
    );
    expectRejected(
      'import type { Item } from "../../../../knowledge-space/domain/types.js";\nexport type Fixture = Item;',
      nestedPath,
    );
  });
});
