import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { skill } from "../../knowledge-space/domain/fixture.js";
import { requirementId } from "../../knowledge-space/index.js";
import { EvidenceControl } from "./EvidenceControl.js";

describe("EvidenceControl", () => {
  it("submits an accepted result for a requirement through its verifier", async () => {
    const onSubmit = vi.fn();
    render(<EvidenceControl item={skill("pronouns")} onSubmitEvidence={onSubmit} />);

    await userEvent.click(screen.getByRole("button", { name: "Aprobada" }));

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenCalledWith(requirementId("pronouns#exercises"), "passed");
  });

  it("submits a failed result too (failures are kept, they shape retention)", async () => {
    const onSubmit = vi.fn();
    render(<EvidenceControl item={skill("pronouns")} onSubmitEvidence={onSubmit} />);

    await userEvent.click(screen.getByRole("button", { name: "Fallida" }));

    expect(onSubmit).toHaveBeenCalledWith(requirementId("pronouns#exercises"), "failed");
  });
});
