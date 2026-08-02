import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { skill } from "../../knowledge-space/domain/fixture.js";
import { ItemNode } from "./ItemNode.js";

describe("ItemNode accessibility", () => {
  it("announces the gate state in Spanish, not the raw English enum", () => {
    render(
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
        />
      </svg>,
    );

    const node = screen.getByRole("button");
    expect(node).toHaveAttribute("aria-label", "pronouns. Disponible");
  });

  it("renders a hex tinted by dimension, over an invisible hit area", () => {
    render(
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
        />
      </svg>,
    );

    const node = screen.getByRole("button");
    // Dimension is exposed so the hex can be tinted by it; the hit area rect remains.
    expect(node).toHaveAttribute("data-dimension", "grammar");
    const hex = node.querySelector(".star");
    expect(hex).not.toBeNull();
    expect(hex?.tagName.toLowerCase()).toBe("polygon");
    expect(hex).toHaveAttribute("data-shape", "hex");
    expect(node.querySelector(".node-box")).not.toBeNull();
  });

  it("shows the dimension glyph inside the hex — a colour-blind-safe redundancy channel", () => {
    render(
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
        />
      </svg>,
    );

    // The fixture's items live on the `grammar` dimension → glyph "G".
    const glyph = screen.getByRole("button").querySelector(".node-glyph");
    expect(glyph?.textContent).toBe("G");
  });
});
