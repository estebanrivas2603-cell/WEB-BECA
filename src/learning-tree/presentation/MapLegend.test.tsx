import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { dimensionId } from "../../knowledge-space/index.js";
import { MapLegend } from "./MapLegend.js";

describe("MapLegend", () => {
  it("teaches the four states plus review and the active area's dimensions", () => {
    render(
      <MapLegend
        dimensions={[
          { id: dimensionId("grammar"), name: "Gramática" },
          { id: dimensionId("vocabulary"), name: "Vocabulario" },
        ]}
      />,
    );

    expect(screen.getByText("Bloqueado")).toBeInTheDocument();
    expect(screen.getByText("Disponible")).toBeInTheDocument();
    expect(screen.getByText("Dominado")).toBeInTheDocument();
    expect(screen.getByText("Necesita repaso")).toBeInTheDocument();
    expect(screen.getByText("Hito")).toBeInTheDocument();
    expect(screen.getByText("Desafío de fase")).toBeInTheDocument();
    expect(screen.getByText("Gramática")).toBeInTheDocument();
    expect(screen.getByText("Vocabulario")).toBeInTheDocument();

    // Each dimension chip carries its glyph so the legend is the map's key, not a colour swatch.
    expect(screen.getByText("G")).toBeInTheDocument();
    expect(screen.getByText("V")).toBeInTheDocument();
  });
});
