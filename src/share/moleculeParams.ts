/**
 * The molecule workbench, to and from the address.
 *
 * A molecule of the library is named by `?molecule=`; one a link carries whole
 * is `?xyz=`, and takes its place. `?operation=` replays an operation of its
 * group, and `?tolerance=` says how closely the structure is read.
 */

import { openLinkedMolecule } from '../components/molecules/linkedMolecule.ts';
import {
  animateOperation,
  selectMolecule,
  setMoleculeTolerance,
  state,
} from '../state/index.ts';

import type { ShareParamSet } from './params.ts';
import { SHARE_PARAMS } from './params.ts';

/**
 * Write what the workbench shows into a query. A setting at its default is
 * left out, so a plain visit keeps a plain address.
 * @param query - Query being built, in place.
 */
export function writeMolecules(query: Record<string, string>): void {
  const { moleculeId, operation, tolerance, xyz } = state.view.molecules;
  const token = xyz.value;
  if (token === null) {
    put(
      query,
      'molecule',
      SHARE_PARAMS.molecule.serialize(moleculeId.value ?? ''),
    );
  } else {
    put(query, 'xyz', SHARE_PARAMS.xyz.serialize(token));
  }
  put(
    query,
    'operation',
    SHARE_PARAMS.operation.serialize(operation.value ?? ''),
  );
  put(query, 'tolerance', SHARE_PARAMS.tolerance.serialize(tolerance.value));
}

/**
 * Move the workbench to what a link names.
 * @param params - The parameters the link carries, already clamped.
 */
export function applyMolecules(params: ShareParamSet): void {
  setMoleculeTolerance(params.tolerance);
  if (params.xyz === '') {
    selectMolecule(params.molecule === '' ? null : params.molecule);
  } else if (params.xyz !== state.view.molecules.xyz.peek()) {
    void openLinkedMolecule(params.xyz);
  }
  // The molecule first: changing it drops the operation being animated, which
  // would otherwise wipe the one the link asked for.
  animateOperation(params.operation === '' ? null : params.operation);
}

function put(query: Record<string, string>, key: string, raw: string | null) {
  if (raw !== null) query[key] = raw;
}
