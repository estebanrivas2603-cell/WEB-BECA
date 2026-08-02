/**
 * Records an evidence submission for a requirement. The learner states the verifier's
 * result; the system derives mastery from it (deriveMastery + gate), never storing the
 * state directly. A requirement can only be satisfied through its verifier.
 */

import type { Item, RequirementId } from "../../knowledge-space/index.js";

export type EvidenceOutcome = "passed" | "failed";

type Props = {
  readonly item: Item;
  readonly onSubmitEvidence: (requirementId: RequirementId, outcome: EvidenceOutcome) => void;
};

export const EvidenceControl = ({ item, onSubmitEvidence }: Props): React.ReactElement => (
  <ul className="evidence-control plain" aria-label="Registrar evidencia">
    {item.evidenceRequirements.map((requirement) => (
      <li key={requirement.id}>
        <p>{requirement.description}</p>
        <button type="button" onClick={() => onSubmitEvidence(requirement.id, "passed")}>
          Aprobada
        </button>
        <button type="button" onClick={() => onSubmitEvidence(requirement.id, "failed")}>
          Fallida
        </button>
      </li>
    ))}
  </ul>
);
