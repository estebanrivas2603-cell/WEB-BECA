/**
 * Layout check CLI: does any edge run through a node?
 *
 * Layouts collide, whether a person placed the nodes or a program did. Eyeballing a 23-item
 * tree already misses cases; at 700 items it is hopeless. So the collision is detected the
 * same way every other content defect is — by a program. The algorithm lives in the
 * presentation layer (`layout.ts`) so it can be unit-tested; this file is only the CLI
 * wrapper. It iterates the area registry, so a new area is checked without editing it.
 *
 * Every area is checked, including generated ones. Exempting a layout because a program
 * produced it had the rule exactly backwards: a generated layout gets no human glance at
 * all, so it needs the check more, not less.
 */

import { AREAS } from "../src/areas/registry.js";
import { check } from "../src/learning-tree/presentation/layout.js";

let failed = false;
for (const { area, layoutStatus } of AREAS) {
  const problems = check(area);
  const origin = layoutStatus === "generated" ? " (layout generado)" : "";
  console.log(`\n${area.name}${origin} — cruces de arista sobre nodo: ${problems.length}`);
  for (const problem of problems) console.log(`  ✗ ${problem}`);
  if (problems.length > 0) failed = true;
}
console.log("");
process.exit(failed ? 1 : 0);
