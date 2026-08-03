/**
 * Records an evidence submission for one requirement. The learner states the verifier's
 * result; the system derives mastery from it (deriveMastery + gate), never storing the
 * state directly. A requirement can only be satisfied through its verifier.
 *
 * The control renders the buttons and NOT the requirement's description, because it now sits
 * directly under that description inside the "Evidencia requerida" list. It used to be its
 * own section further down the panel and repeated the sentence so the buttons had something
 * to refer to — printing the same line twice in the most valuable space on the screen. Three
 * design reviews flagged the duplication independently.
 *
 * `role="group"` with the requirement in its label so a screen reader hears which evidence a
 * loose "Aprobada" belongs to, which was the other half of the same problem.
 */

import type { EvidenceRequirement, RequirementId } from "../../knowledge-space/index.js";

export type EvidenceOutcome = "passed" | "failed";

type Props = {
  readonly requirement: EvidenceRequirement;
  readonly onSubmitEvidence: (requirementId: RequirementId, outcome: EvidenceOutcome) => void;
};

export const EvidenceControl = ({ requirement, onSubmitEvidence }: Props): React.ReactElement => (
  <div
    className="evidence-control"
    role="group"
    aria-label={`Registrar evidencia: ${requirement.description}`}
  >
    <button type="button" onClick={() => onSubmitEvidence(requirement.id, "passed")}>
      Aprobada
    </button>
    <button type="button" onClick={() => onSubmitEvidence(requirement.id, "failed")}>
      Fallida
    </button>
  </div>
);
