/**
 * Branded identifiers.
 *
 * Plain string aliases would let an AreaId be passed where an ItemId is expected,
 * pushing the error to runtime validation. Branding makes it a compile error.
 *
 * See docs/spec/modelo-dominio.md §2.
 */

declare const brand: unique symbol;

export type Branded<T, B extends string> = T & { readonly [brand]: B };

export type AreaId = Branded<string, "AreaId">;
export type DimensionId = Branded<string, "DimensionId">;
export type PhaseId = Branded<string, "PhaseId">;
export type ItemId = Branded<string, "ItemId">;
export type RequirementId = Branded<string, "RequirementId">;
export type GoalId = Branded<string, "GoalId">;

/** Milliseconds since the UTC epoch. */
export type Timestamp = Branded<number, "Timestamp">;

/** Non-negative integer grid coordinate. */
export type GridUnit = Branded<number, "GridUnit">;

export const areaId = (value: string): AreaId => value as AreaId;
export const dimensionId = (value: string): DimensionId => value as DimensionId;
export const phaseId = (value: string): PhaseId => value as PhaseId;
export const itemId = (value: string): ItemId => value as ItemId;
export const requirementId = (value: string): RequirementId => value as RequirementId;
export const goalId = (value: string): GoalId => value as GoalId;
export const timestamp = (value: number): Timestamp => value as Timestamp;
export const gridUnit = (value: number): GridUnit => value as GridUnit;

/** A list guaranteed to hold at least one element. */
export type NonEmpty<T> = readonly [T, ...T[]];
