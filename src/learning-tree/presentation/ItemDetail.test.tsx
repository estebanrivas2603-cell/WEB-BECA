import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { makeArea, skill } from "../../knowledge-space/domain/fixture.js";
import { ItemDetail } from "./ItemDetail.js";

describe("ItemDetail focus management", () => {
  it("moves focus into the panel when it opens", () => {
    render(<ItemDetail area={makeArea()} item={skill("pronouns")} onClose={() => {}} />);

    const panel = screen.getByRole("complementary", { name: "Detalle del ítem" });
    expect(panel).toHaveFocus();
  });

  it("closes on Escape", async () => {
    const onClose = vi.fn();
    render(<ItemDetail area={makeArea()} item={skill("pronouns")} onClose={onClose} />);

    await userEvent.keyboard("{Escape}");

    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
