import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { id, makeArea, skill } from "../../knowledge-space/domain/fixture.js";
import { timestamp } from "../../knowledge-space/index.js";
import type { RetentionReading } from "../../progress/index.js";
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

describe("ItemDetail retention section", () => {
  const fading: RetentionReading = {
    itemId: id("pronouns"),
    retention: 0.6,
    status: "fading",
    daysSinceReview: 20,
  };

  it("shows retention status, percentage and days since review when the item is mastered", () => {
    render(
      <ItemDetail
        area={makeArea()}
        item={skill("pronouns")}
        onClose={() => {}}
        retention={fading}
      />,
    );

    expect(screen.getByText(/debilit/i)).toBeInTheDocument();
    expect(screen.getByText(/60\s*%/)).toBeInTheDocument();
    expect(screen.getByText(/20\s*d[íi]as/i)).toBeInTheDocument();
  });

  it("hides the retention section when it does not apply (item never mastered)", () => {
    render(
      <ItemDetail
        area={makeArea()}
        item={skill("pronouns")}
        onClose={() => {}}
        retention={{
          itemId: id("pronouns"),
          retention: 0,
          status: "notApplicable",
          daysSinceReview: 0,
        }}
      />,
    );

    expect(screen.queryByText(/retención/i)).toBeNull();
  });
});

// Keep the timestamp import in use — Vitest strips unused imports on some setups.
void timestamp;
