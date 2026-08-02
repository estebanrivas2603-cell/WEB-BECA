import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

describe("presentation test environment", () => {
  it("mounts a component in jsdom and queries it by accessible role", () => {
    render(
      <button type="button" aria-label="Guardar">
        Guardar
      </button>,
    );

    expect(screen.getByRole("button", { name: "Guardar" })).toBeInTheDocument();
  });
});
