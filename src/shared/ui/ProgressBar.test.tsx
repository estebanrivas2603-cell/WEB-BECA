import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ProgressBar } from "./ProgressBar.js";

describe("ProgressBar", () => {
  it("exposes progress to assistive tech via role and aria values", () => {
    render(<ProgressBar value={3} max={4} label="ítems dominados" />);

    const bar = screen.getByRole("progressbar");
    expect(bar).toHaveAttribute("aria-valuenow", "3");
    expect(bar).toHaveAttribute("aria-valuemin", "0");
    expect(bar).toHaveAttribute("aria-valuemax", "4");
    expect(bar).toHaveAttribute("aria-valuetext", "3 de 4 ítems dominados");
  });

  it("does not divide by zero for an empty phase", () => {
    render(<ProgressBar value={0} max={0} label="ítems" />);

    const bar = screen.getByRole("progressbar");
    expect(bar).toHaveAttribute("aria-valuenow", "0");
    expect(bar).toHaveAttribute("aria-valuemax", "0");
  });
});
