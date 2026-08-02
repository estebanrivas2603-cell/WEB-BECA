import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ReviewControl } from "./ReviewControl.js";

describe("ReviewControl", () => {
  it("reports the chosen review outcome", async () => {
    const onReview = vi.fn();
    render(<ReviewControl onReview={onReview} />);

    await userEvent.click(screen.getByRole("button", { name: "Sólido" }));

    expect(onReview).toHaveBeenCalledTimes(1);
    expect(onReview).toHaveBeenCalledWith("solid");
  });

  it("offers all three outcomes", () => {
    render(<ReviewControl onReview={() => {}} />);

    expect(screen.getByRole("button", { name: "Sólido" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Flojo" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Fallé" })).toBeInTheDocument();
  });
});
