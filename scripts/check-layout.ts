/**
 * Layout check CLI: does any edge run through a node?
 *
 * Positions are authored by hand, and hand-authored layouts collide. Eyeballing a
 * 23-item tree already misses cases; at 700 items it is hopeless. So the collision is
 * detected the same way every other content defect is — by a program. The algorithm
 * lives in the presentation layer (`layout.ts`) so it can be unit-tested; this file is
 * only the CLI wrapper. It iterates the area registry, so a new area is checked without
 * editing this script.
 */

import { AREAS } from "../src/areas/registry.js";
import { check } from "../src/learning-tree/presentation/layout.js";

let failed = false;
for (const { area, layoutStatus } of AREAS) {
  if (layoutStatus === "generated") {
    console.log(`\n${area.name} — layout generado (sin autoría manual): salteado.`);
    continue;
  }
  const problems = check(area);
  console.log(`\n${area.name} — cruces de arista sobre nodo: ${problems.length}`);
  for (const problem of problems) console.log(`  ✗ ${problem}`);
  if (problems.length > 0) failed = true;
}
console.log("");
process.exit(failed ? 1 : 0);
