import { render, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { skill } from "../../knowledge-space/domain/fixture.js";
import { ItemNode } from "./ItemNode.js";

/** Scoped to its own container so a test may render more than one node without ambiguity. */
const renderNode = (props: Partial<Parameters<typeof ItemNode>[0]> = {}): HTMLElement => {
  const { container } = render(
    <svg>
      <title>árbol de prueba</title>
      <ItemNode
        item={skill("pronouns")}
        gate="available"
        retention="notApplicable"
        selected={false}
        newlyAvailable={false}
        recommended={false}
        progressRatio={0}
        onSelect={() => {}}
        {...props}
      />
    </svg>,
  );
  return within(container).getByRole("button");
};

describe("ItemNode accessibility", () => {
  it("announces the gate state in Spanish, not the raw English enum", () => {
    expect(renderNode()).toHaveAttribute("aria-label", "pronouns. Disponible");
  });

  it("renders a square plate over an invisible hit area", () => {
    const node = renderNode();

    // The plate is a square whose footprint matches the box layout.ts measures for edge
    // crossings, so what the checker guarantees is what the eye sees. Dimension stays on the
    // parent as a hook, but it no longer tints anything — the glyph carries it.
    expect(node).toHaveAttribute("data-dimension", "grammar");
    const plate = node.querySelector(".plate");
    expect(plate).not.toBeNull();
    expect(plate?.tagName.toLowerCase()).toBe("rect");
    expect(plate).toHaveAttribute("width", plate?.getAttribute("height"));
    expect(node.querySelector(".plate-keyline")).not.toBeNull();
    expect(node.querySelector(".node-box")).not.toBeNull();
  });

  it("strikes the dimension glyph into the plate — a colour-blind-safe redundancy channel", () => {
    // The fixture's items live on the `grammar` dimension → glyph "A" inside the plate.
    expect(renderNode().querySelector(".node-glyph")?.textContent).toBe("A");
  });

  it("stamps the 済 seal only once mastered", () => {
    expect(renderNode({ gate: "available" }).querySelector(".seal")).toBeNull();

    const mastered = renderNode({ gate: "mastered" });
    expect(mastered.querySelector(".seal-kanji")?.textContent).toBe("済");
  });
});
