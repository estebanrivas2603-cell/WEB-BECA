/**
 * Content validation gate.
 *
 * Step 4 of the quality gate: a pedagogical defect blocks the commit exactly like a
 * type error. See docs/arquitectura/estructura.md §7.
 */

import { ENGLISH_ACCEPTANCE } from "../src/areas/english/acceptance/index.js";
import { ENGLISH } from "../src/areas/english/index.js";
import { validateAcceptance } from "../src/content-acceptance/index.js";
import { formatValidationReport, hasValidationErrors } from "../src/content-acceptance/report.js";
import { validateArea } from "../src/knowledge-space/index.js";
import type { Clock } from "../src/shared/clock.js";
import { systemClock } from "../src/shared/clock.js";

export const runValidation = (
  clock: Clock,
  write: (output: string) => void = (output) => process.stdout.write(output),
): number => {
  const reports = [
    {
      area: { name: ENGLISH.name, activeCount: ENGLISH.items.length },
      structural: validateArea(ENGLISH),
      acceptance: validateAcceptance(
        ENGLISH,
        ENGLISH_ACCEPTANCE.policy,
        ENGLISH_ACCEPTANCE.manifest,
        clock,
      ),
    },
  ];
  write(formatValidationReport(reports));
  return hasValidationErrors(reports) ? 1 : 0;
};

const isDirectExecution = process.argv[1]
  ?.replaceAll("\\", "/")
  .endsWith("scripts/validate-content.ts");
if (isDirectExecution) process.exitCode = runValidation(systemClock);
