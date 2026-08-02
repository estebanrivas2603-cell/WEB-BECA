/**
 * Side panel for the selected item.
 *
 * The source is shown, not hidden: it is what separates this from an invented list.
 */

import { useRef } from "react";
import type { Area, Item, RequirementId, Verifier } from "../../knowledge-space/index.js";
import { descendants, effectivePrerequisites } from "../../knowledge-space/index.js";
import type { ReviewOutcome } from "../../progress/index.js";
import { usePanelFocus } from "../hooks/usePanelFocus.js";
import { EvidenceControl, type EvidenceOutcome } from "./EvidenceControl.js";
import { ReviewControl } from "./ReviewControl.js";

type Props = {
  readonly area: Area;
  readonly item: Item | undefined;
  readonly onClose: () => void;
  readonly onSubmitEvidence?: (requirementId: RequirementId, outcome: EvidenceOutcome) => void;
  readonly onReview?: (outcome: ReviewOutcome) => void;
};

const verifierLabel = (verifier: Verifier): string => {
  switch (verifier.kind) {
    case "answerKey":
      return `Clave de respuestas — ${verifier.reference}`;
    case "pastExam":
      return `Examen pasado — ${verifier.reference} (mínimo ${verifier.minScore})`;
    case "srsAccuracy":
      return `Tasa de acierto ≥ ${Math.round(verifier.minRate * 100)}% en ${verifier.deck}`;
    case "person":
      return `Corrige: ${verifier.who}`;
    case "service":
      return `Servicio: ${verifier.name}`;
    case "selfAssessed":
      return `Autoevaluado — ${verifier.justification}`;
  }
};

const isWeak = (verifier: Verifier): boolean => verifier.kind === "selfAssessed";

export const ItemDetail = ({
  area,
  item,
  onClose,
  onSubmitEvidence,
  onReview,
}: Props): React.ReactElement | null => {
  const panelRef = useRef<HTMLElement>(null);
  usePanelFocus(panelRef, item !== undefined, onClose);

  if (item === undefined) return null;

  const prerequisites = effectivePrerequisites(item, area);
  const unblocks = descendants(area, item.id).size;
  const titleOf = (id: string): string =>
    area.items.find((candidate) => candidate.id === id)?.title ?? id;

  return (
    <aside className="detail" aria-label="Detalle del ítem" ref={panelRef} tabIndex={-1}>
      <header className="detail-header">
        <p className="label">
          {item.kind === "milestone"
            ? "Hito"
            : item.kind === "phaseChallenge"
              ? "Desafío de fase"
              : "Habilidad"}
        </p>
        <h2>{item.title}</h2>
        <button type="button" className="detail-close" onClick={onClose} aria-label="Cerrar">
          ×
        </button>
      </header>

      <section>
        <p className="label">Qué significa dominarlo</p>
        <p className="statement">{item.statement}</p>
      </section>

      {item.subSkills.length > 0 ? (
        <section>
          <p className="label">Componentes</p>
          <ul className="plain">
            {item.subSkills.map((skill) => (
              <li key={skill.id}>{skill.description}</li>
            ))}
          </ul>
        </section>
      ) : null}

      <section>
        <p className="label">Evidencia requerida</p>
        <ul className="plain">
          {item.evidenceRequirements.map((requirement) => (
            <li key={requirement.id}>
              <p>{requirement.description}</p>
              <p className={isWeak(requirement.verifier) ? "verifier weak" : "verifier"}>
                {verifierLabel(requirement.verifier)}
              </p>
            </li>
          ))}
        </ul>
      </section>

      {prerequisites.length > 0 ? (
        <section>
          <p className="label">Requiere</p>
          <ul className="plain">
            {prerequisites.map((id) => (
              <li key={id}>{titleOf(id)}</li>
            ))}
          </ul>
        </section>
      ) : null}

      <section>
        <p className="label">Habilita</p>
        <p className="numeric">{unblocks} ítems</p>
      </section>

      <section>
        <p className="label">Fuente</p>
        <p className="source">
          {item.source.kind} · {item.source.reference}
        </p>
      </section>

      {onSubmitEvidence !== undefined ? (
        <section>
          <p className="label">Presentar evidencia</p>
          <EvidenceControl item={item} onSubmitEvidence={onSubmitEvidence} />
        </section>
      ) : null}

      {onReview !== undefined ? (
        <section>
          <p className="label">Repaso</p>
          <ReviewControl onReview={onReview} />
        </section>
      ) : null}
    </aside>
  );
};
