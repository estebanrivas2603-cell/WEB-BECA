import type { ValidationReport } from "../knowledge-space/index.js";
import type { AcceptanceReport, ContentIssue } from "./domain/types.js";
export type ContentValidationResult = {
  readonly area: { readonly name: string; readonly activeCount: number };
  readonly structural: ValidationReport;
  readonly acceptance: AcceptanceReport;
};
type IssueGroup = {
  readonly issue: ContentIssue;
  readonly affectedIds: readonly string[];
};

const MAX_DETAIL_GROUPS = 5;

const codeNumber = (code: string): number => Number(code.slice(1));

const groupIssues = (issues: readonly ContentIssue[]): readonly IssueGroup[] => {
  const groups = new Map<string, { issue: ContentIssue; affectedIds: Set<string> }>();
  for (const issue of issues) {
    const key = `${issue.code}\u0000${issue.message}`;
    const group = groups.get(key) ?? { issue, affectedIds: new Set<string>() };
    for (const id of issue.affectedIds) group.affectedIds.add(id);
    groups.set(key, group);
  }
  return [...groups.values()]
    .sort((left, right) => codeNumber(left.issue.code) - codeNumber(right.issue.code))
    .map((group) => ({ issue: group.issue, affectedIds: [...group.affectedIds].sort() }));
};

const countLabel = (count: number, singular: string, plural: string): string =>
  `${count} ${count === 1 ? singular : plural}`;

const formatAcceptanceIssues = (
  issues: readonly ContentIssue[],
  severity: "warning" | "error",
): readonly string[] => {
  if (issues.length === 0) return [];
  const label = severity === "error" ? "errors" : "warnings";
  const glyph = severity === "error" ? "✗" : "!";
  const groups = groupIssues(issues);
  const details = groups
    .slice(0, MAX_DETAIL_GROUPS)
    .map(
      (group) =>
        `    ${glyph} ${group.issue.code}  ${group.issue.message} (${countLabel(group.affectedIds.length, "affected ID", "affected IDs")})`,
    );
  const hidden = groups.length - MAX_DETAIL_GROUPS;
  return [
    `  C ${label} — ${countLabel(issues.length, "finding", "findings")}`,
    ...details,
    ...(hidden > 0 ? [`    … ${hidden} more C findings (details capped)`] : []),
    `    affected IDs: ${groups
      .map((group) => `${group.issue.code}=[${group.affectedIds.join(", ")}]`)
      .join("; ")}`,
  ];
};

export const formatValidationReport = (results: readonly ContentValidationResult[]): string => {
  const lines: string[] = [];
  for (const result of results) {
    lines.push(`\n${result.area.name} — ${result.area.activeCount} ítems`);
    for (const issue of result.structural.errors) {
      lines.push(`  ✗ ${issue.code}  ${issue.message}`);
    }
    for (const issue of result.structural.warnings) {
      lines.push(`  ! ${issue.code}  ${issue.message}`);
    }
    if (result.structural.ok && result.structural.warnings.length === 0) {
      lines.push("  ✓ sin problemas");
    }
    lines.push(...formatAcceptanceIssues(result.acceptance.errors, "error"));
    lines.push(...formatAcceptanceIssues(result.acceptance.warnings, "warning"));
  }
  return [...lines, ""].join("\n");
};

export const hasValidationErrors = (results: readonly ContentValidationResult[]): boolean =>
  results.some((result) => !result.structural.ok || result.acceptance.errors.length > 0);
