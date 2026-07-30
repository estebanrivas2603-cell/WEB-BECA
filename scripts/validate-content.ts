/**
 * Content validation gate.
 *
 * Step 4 of the quality gate: a pedagogical defect blocks the commit exactly like a
 * type error. See docs/arquitectura/estructura.md §7.
 */

import { ENGLISH } from "../src/areas/english/index.js";
import { type Area, validateArea } from "../src/knowledge-space/index.js";

const AREAS: readonly Area[] = [ENGLISH];

let failed = false;

for (const area of AREAS) {
  const report = validateArea(area);
  const activeCount = area.items.length;

  console.log(`\n${area.name} — ${activeCount} ítems`);

  for (const issue of report.errors) {
    console.log(`  ✗ ${issue.code}  ${issue.message}`);
  }
  for (const issue of report.warnings) {
    console.log(`  ! ${issue.code}  ${issue.message}`);
  }
  if (report.ok && report.warnings.length === 0) {
    console.log("  ✓ sin problemas");
  }
  if (!report.ok) failed = true;
}

console.log("");
process.exit(failed ? 1 : 0);
