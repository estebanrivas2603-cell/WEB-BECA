import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { skill } from "../../knowledge-space/domain/fixture.js";
import type { EvidenceRequirement } from "../../knowledge-space/index.js";
import { requirementId } from "../../knowledge-space/index.js";
import { EvidenceControl } from "./EvidenceControl.js";

const requirement = skill("pronouns").evidenceRequirements[0] as EvidenceRequirement;

describe("EvidenceControl", () => {
  it("submits an accepted result for a requirement through its verifier", async () => {
    const onSubmit = vi.fn();
    render(<EvidenceControl requirement={requirement} onSubmitEvidence={onSubmit} />);

    await userEvent.click(screen.getByRole("button", { name: "Aprobada" }));

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenCalledWith(requirementId("pronouns#exercises"), "passed");
  });

  it("submits a failed result too (failures are kept, they shape retention)", async () => {
    const onSubmit = vi.fn();
    render(<EvidenceControl requirement={requirement} onSubmitEvidence={onSubmit} />);

    await userEvent.click(screen.getByRole("button", { name: "Fallida" }));

    expect(onSubmit).toHaveBeenCalledWith(requirementId("pronouns#exercises"), "failed");
  });

  it("names the requirement in the group label so a loose 'Aprobada' is not ambiguous", () => {
    // The buttons no longer sit under a repeated copy of the description, so the only thing
    // telling assistive tech which evidence they belong to is this label.
    render(<EvidenceControl requirement={requirement} onSubmitEvidence={vi.fn()} />);

    expect(screen.getByRole("group").getAttribute("aria-label")).toContain(requirement.description);
  });
});
