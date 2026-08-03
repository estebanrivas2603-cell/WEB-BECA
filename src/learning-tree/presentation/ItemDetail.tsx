/**
 * Side panel for the selected item.
 *
 * The source is shown, not hidden: it is what separates this from an invented list.
 */

import { useRef } from "react";
import type { Area, Item, RequirementId, Verifier } from "../../knowledge-space/index.js";
import { descendants, effectivePrerequisites } from "../../knowledge-space/index.js";
import type { RetentionReading, ReviewOutcome } from "../../progress/index.js";
import { usePanelFocus } from "../hooks/usePanelFocus.js";
import { EvidenceControl, type EvidenceOutcome } from "./EvidenceControl.js";
import { retentionLabel } from "./labels.js";
import { ReviewControl } from "./ReviewControl.js";

type Props = {
  readonly area: Area;
  readonly item: Item | undefined;
  readonly onClose: () => void;
  readonly onSubmitEvidence?: (requirementId: RequirementId, outcome: EvidenceOutcome) => void;
  readonly onReview?: (outcome: ReviewOutcome) => void;
  // Explicit `| undefined` — callers pass `map.get(id)` which is nullable, so a strict
  // `retention?: RetentionReading` would reject the very use case this prop was added for.
  readonly retention?: RetentionReading | undefined;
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
  retention,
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

      {/*
        Evidence is stated ONCE, with its verifier and its buttons directly beneath it. This
        used to be two sections — a list here and a "Presentar evidencia" block further down
        that reprinted every description so its buttons had something to refer to. The result
        was the same sentence twice in the panel's most valuable space, which three design
        reviews flagged separately.
      */}
      <section>
        <p className="label">Evidencia requerida</p>
        <ul className="plain">
          {item.evidenceRequirements.map((requirement) => (
            <li key={requirement.id}>
              <p>{requirement.description}</p>
              <p className={isWeak(requirement.verifier) ? "verifier weak" : "verifier"}>
                {verifierLabel(requirement.verifier)}
              </p>
              {onSubmitEvidence === undefined ? null : (
                <EvidenceControl requirement={requirement} onSubmitEvidence={onSubmitEvidence} />
              )}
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
        <p className="numeric">
          {unblocks} {unblocks === 1 ? "ítem" : "ítems"}
        </p>
      </section>

      <section>
        <p className="label">Fuente</p>
        <p className="source">
          {item.source.kind} · {item.source.reference}
        </p>
      </section>

      {retention !== undefined && retention.status !== "notApplicable" ? (
        <section aria-label="Retención">
          <p className="label">Retención</p>
          <div
            className={`retention retention--${retention.status}`}
            role="meter"
            aria-valuenow={Math.round(retention.retention * 100)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuetext={retentionLabel(retention.status)}
          >
            <span style={{ width: `${Math.round(retention.retention * 100)}%` }} />
          </div>
          <p className="retention-status">
            {retentionLabel(retention.status)} · {Math.round(retention.retention * 100)}%
          </p>
          <p className="retention-days">
            {retention.daysSinceReview} {retention.daysSinceReview === 1 ? "día" : "días"} desde el
            último repaso
          </p>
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
