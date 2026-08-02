import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { MEXT_2028 } from "../../areas/english/goals.js";
import { GoalSelector } from "./GoalSelector.js";

describe("GoalSelector", () => {
  it("lists every goal plus a 'no goal' option, and reports the current selection", () => {
    render(<GoalSelector goals={[MEXT_2028]} activeGoalId={MEXT_2028.id} onSelect={() => {}} />);

    expect(screen.getByRole("option", { name: /sin objetivo/i })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: /MEXT 2028/i })).toBeInTheDocument();
    expect((screen.getByRole("option", { name: /MEXT 2028/i }) as HTMLOptionElement).selected).toBe(
      true,
    );
  });

  it("calls onSelect with the goal when the user picks it", async () => {
    const onSelect = vi.fn();
    const user = userEvent.setup();
    render(<GoalSelector goals={[MEXT_2028]} activeGoalId={undefined} onSelect={onSelect} />);

    await user.selectOptions(screen.getByRole("combobox"), MEXT_2028.id);

    expect(onSelect).toHaveBeenCalledWith(MEXT_2028);
  });

  it("calls onSelect with undefined when the learner clears the goal", async () => {
    const onSelect = vi.fn();
    const user = userEvent.setup();
    render(<GoalSelector goals={[MEXT_2028]} activeGoalId={MEXT_2028.id} onSelect={onSelect} />);

    await user.selectOptions(screen.getByRole("combobox"), "");

    expect(onSelect).toHaveBeenCalledWith(undefined);
  });
});
