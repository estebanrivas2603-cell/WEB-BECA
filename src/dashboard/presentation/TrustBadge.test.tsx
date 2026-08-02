import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TrustBadge } from "./TrustBadge.js";

describe("TrustBadge", () => {
  it("labels a trusted phase as confiable", () => {
    render(<TrustBadge trust="trusted" />);
    const badge = screen.getByText(/confiable/i);
    expect(badge).toBeInTheDocument();
    expect(badge).toHaveAttribute("data-trust", "trusted");
  });

  it("labels a provisional phase as provisional", () => {
    render(<TrustBadge trust="provisional" />);
    const badge = screen.getByText(/provisional/i);
    expect(badge).toBeInTheDocument();
    expect(badge).toHaveAttribute("data-trust", "provisional");
  });
});
