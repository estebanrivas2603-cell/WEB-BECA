import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { isActive } from "../../../knowledge-space/index.js";
import { fromTreeV1 } from "./from-tree-v1.js";

const validNode = {
  id: "EN-P0-GR-01",
  phase: "P0",
  dimension: "grammar",
  title: "Chunks y orden mínimo",
  observableCapability: "combina palabras memorizadas en enunciados mínimos.",
  subskills: ["saludo + nombre"],
  prerequisites: [],
  sources: ["CEFR-CV"],
  status: "core",
} as const;

describe("fromTreeV1 contract", () => {
  it("translates a well-formed tree-v1 payload into Item[] (valid case)", () => {
    const result = fromTreeV1({ schemaVersion: 1, nodes: [validNode] });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value).toHaveLength(1);
    const [item] = result.value;
    expect(item?.id).toBe("EN-P0-GR-01");
    expect(item?.statement).toBe(validNode.observableCapability);
    expect(item && isActive(item)).toBe(true);
    // The tree-v1 payload declares no verifiers — the contract honestly encodes that as
    // a selfAssessed placeholder whose justification begins with "evidence-debt:".
    expect(item?.evidenceRequirements[0]?.verifier).toMatchObject({
      kind: "selfAssessed",
      justification: expect.stringMatching(/^evidence-debt:/),
    });
  });

  it("returns ContractError[] when the payload has no nodes array (invalid case)", () => {
    const result = fromTreeV1({ schemaVersion: 1 });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.length).toBeGreaterThan(0);
    expect(result.error[0]?.path).toContain("nodes");
  });

  it("returns ContractError[] when a prerequisite references an unknown id", () => {
    const orphan = { ...validNode, prerequisites: ["EN-Z-99"] };
    const result = fromTreeV1({ schemaVersion: 1, nodes: [orphan] });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.some((e) => e.message.includes("EN-Z-99"))).toBe(true);
  });

  it("translates the real tree-v1/english-tree.json without structural errors", () => {
    const raw = JSON.parse(
      readFileSync(resolve(process.cwd(), "tree-v1/english-tree.json"), "utf8"),
    );

    const result = fromTreeV1(raw);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.length).toBe(70);
    // Every translated item preserves its observable capability as its statement.
    expect(result.value.every((item) => item.statement.length > 0)).toBe(true);
  });

  it("uses authored evidenceRequirements when present, instead of the debt placeholder", () => {
    const withVerifier = {
      ...validNode,
      evidenceRequirements: [
        {
          id: "EN-P0-GR-01#exercises",
          type: "exerciseSet",
          description: "Resolver 20 ejercicios EGP con al menos 18 correctas.",
          verifier: {
            kind: "answerKey",
            reference: "test-english.com/pre-a1/chunks",
          },
        },
      ],
    };

    const result = fromTreeV1({ schemaVersion: 1, nodes: [withVerifier] });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const [item] = result.value;
    expect(item?.evidenceRequirements).toHaveLength(1);
    expect(item?.evidenceRequirements[0]?.verifier).toEqual({
      kind: "answerKey",
      reference: "test-english.com/pre-a1/chunks",
    });
    expect(item?.evidenceRequirements[0]?.id).toBe("EN-P0-GR-01#exercises");
  });

  it("rejects a node whose authored verifier has an unknown kind", () => {
    const bad = {
      ...validNode,
      evidenceRequirements: [
        {
          id: "EN-P0-GR-01#exercises",
          type: "exerciseSet",
          description: "test",
          verifier: { kind: "wizard", spell: "expelliarmus" },
        },
      ],
    };

    const result = fromTreeV1({ schemaVersion: 1, nodes: [bad] });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.some((e) => e.message.includes("verifier"))).toBe(true);
  });
});
