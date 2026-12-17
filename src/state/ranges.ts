/**
 * The bounds of every number a link, or a control, can hand the tool.
 *
 * Written once so the share codec that clamps an address and the action that
 * clamps a click cannot drift apart. A shared link is untrusted input: without
 * a ceiling, `?supercell=40` asks for 64000 cells of a 192-operation group and
 * the page never comes back.
 */

import { MOLECULE_3D_RANGES } from 'react-cheminfo/molecule3d';
import { DEFAULT_TOLERANCE } from 'react-cheminfo/point-groups';

/** One bound, as both the share codec and the state action read it. */
export interface NumberRange {
  minimum: number;
  maximum: number;
  /** What the tool shows when nothing asks for anything else. */
  initial: number;
}

/** The 230 space groups, numbered as the International Tables number them. */
export const SPACE_GROUP_RANGE: NumberRange = {
  minimum: 1,
  maximum: 230,
  // Rock salt: the structure a first course meets first, and the group with the
  // most operations, so the cell builder opens on its hardest case.
  initial: 225,
};

/**
 * Which setting of a space group is in force. The 521 settings of the
 * International Tables put at most 18 on one group; the ceiling is loose on
 * purpose, and a number past the end of a group's own list falls back to its
 * first setting where it is read.
 */
export const SETTING_RANGE: NumberRange = {
  minimum: 0,
  maximum: 31,
  initial: 0,
};

/** How many cells are drawn along each axis of the crystal workbench. */
export const SUPERCELL_RANGE: NumberRange = {
  minimum: 1,
  maximum: 4,
  initial: 1,
};

/** How many cells the plane workbench repeats along each direction. */
export const TILES_RANGE: NumberRange = { minimum: 1, maximum: 10, initial: 4 };

/**
 * How closely the molecule workbench reads a structure, in ångström: the span
 * the family's 3D viewer reads a group at, so any tolerance its link carries
 * is one this page reads at too.
 */
export const TOLERANCE_RANGE: NumberRange = {
  minimum: MOLECULE_3D_RANGES.symmetryTolerance.minimum,
  maximum: MOLECULE_3D_RANGES.symmetryTolerance.maximum,
  initial: DEFAULT_TOLERANCE,
};

/** The step of the tolerance slider, which is also what a value is rounded to. */
export const TOLERANCE_STEP = MOLECULE_3D_RANGES.symmetryTolerance.step;

/**
 * Bring a tolerance inside {@link TOLERANCE_RANGE}, on its step.
 * @param value - The tolerance asked for, in ångström.
 * @returns The nearest one the workbench reads at.
 */
export function clampTolerance(value: number): number {
  if (!Number.isFinite(value)) return TOLERANCE_RANGE.initial;
  const bounded = Math.min(
    TOLERANCE_RANGE.maximum,
    Math.max(TOLERANCE_RANGE.minimum, value),
  );
  // Divided rather than multiplied by the step, so 0.07 is 0.07 and not
  // 0.07000000000000001.
  const steps = Math.round(1 / TOLERANCE_STEP);
  return Math.round(bounded * steps) / steps;
}

/**
 * Bring a number inside a range, rounding it to a whole one.
 * @param value - The number asked for.
 * @param range - The bound it must respect.
 * @returns The nearest whole number the tool can serve.
 */
export function clampToRange(value: number, range: NumberRange): number {
  if (!Number.isFinite(value)) return range.initial;
  return Math.min(range.maximum, Math.max(range.minimum, Math.round(value)));
}
