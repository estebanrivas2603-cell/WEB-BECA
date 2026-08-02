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

  it("renders a star tinted by dimension, over an invisible hit area", () => {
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
    // Dimension is exposed on the parent so the star can be tinted by it. Skills render as a
    // circle (a proper star, not a hex chip); milestone and challenge kinds keep their unique
    // silhouettes (rhombus and double-ring).
    expect(node).toHaveAttribute("data-dimension", "grammar");
    const star = node.querySelector(".star");
    expect(star).not.toBeNull();
    expect(star?.tagName.toLowerCase()).toBe("circle");
    expect(star).toHaveAttribute("data-shape", "star");
    expect(node.querySelector(".node-box")).not.toBeNull();
  });

  it("shows the dimension glyph as a tag next to the label — a colour-blind-safe redundancy channel", () => {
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

    // The fixture's items live on the `grammar` dimension → tag "G" beside the label.
    const tag = screen.getByRole("button").querySelector(".node-dim-tag");
    expect(tag?.textContent).toBe("G");
  });
});
