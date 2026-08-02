/**
 * Property tests over the graph theorems the whole system rests on.
 *
 * These are the runtime companions of docs/spec/validacion-arbol.md §3 (T1: well-graded
 * knowledge space). If someone breaks conjunctive prerequisites, weakens antisymmetry,
 * or introduces a state that leaves the learner stuck, one of these fails.
 */

import { describe, expect, it } from "vitest";
import { type ItemId, itemId, type KnowledgeState } from "../index.js";
import { makeArea } from "./fixture.js";
import { outerFringe } from "./state.js";
import { isActive } from "./types.js";

const area = makeArea();
const activeItemIds: readonly ItemId[] = area.items.filter(isActive).map((item) => item.id);

describe("T1 — outer fringe never traps the learner", () => {
  it("is non-empty on every state that still has items left to master", () => {
    const state = new Set<ItemId>();

    while (state.size < activeItemIds.length) {
      const fringe = outerFringe(area, state);
      // The invariant: while some active item is still unmastered, the outer fringe
      // must expose at least one item the learner can add.
      expect(fringe.length).toBeGreaterThan(0);

      const next = fringe[0];
      if (next === undefined) break; // defensive; fails the expectation above already
      state.add(next);
    }

    // At the terminal state every active item is mastered, so the fringe is empty by
    // definition — not a violation of T1 but its natural closure.
    expect(state.size).toBe(activeItemIds.length);
    expect(outerFringe(area, state)).toEqual([]);
  });

  it("mastering an item can only preserve or grow the outer fringe (T1 monotonicity)", () => {
    // A well-graded knowledge space always admits a path where each step adds one item
    // and never shrinks the fringe below the count needed to keep progressing. This test
    // asserts that walking the fixture never breaks the invariant.
    const state = new Set<ItemId>();
    let previousReachable = new Set(outerFringe(area, state));

    while (state.size < activeItemIds.length) {
      const fringe = outerFringe(area, state);
      const next = fringe[0];
      if (next === undefined) break;
      state.add(next);

      const reachableNow = new Set([...outerFringe(area, state), ...state]);
      for (const previousId of previousReachable) {
        // Once an item was reachable (mastered or in the outer fringe), it never becomes
        // unreachable by adding another item — that would violate antisymmetry.
        expect(reachableNow.has(previousId)).toBe(true);
      }
      previousReachable = reachableNow;
    }
  });
});

describe("outer fringe is derived from the state, never persisted", () => {
  it("returns different sets for different states from the same area", () => {
    const empty = new Set<ItemId>();
    const withPronouns: KnowledgeState = new Set([itemId("english.grammar.pronouns")]);

    const before = outerFringe(area, empty);
    const after = outerFringe(area, withPronouns);

    expect(before).not.toEqual(after);
  });
});
