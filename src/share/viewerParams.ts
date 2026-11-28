/**
 * How the atoms are drawn, as a link carries it: the parameters every 3D viewer
 * of the family writes, so a link opens on the representation and the surface
 * it was shared with. A setting at its default is never written.
 */

import { linkedMolecule3DSettings } from 'react-cheminfo/molecule3d';

import { viewer } from '../state/viewerSettings.ts';

/**
 * Store how a link says the atoms are drawn, from the decoded query; what it
 * does not name keeps its value. `viewerQuery` gives the settings away from
 * their default, as decoded query entries, and reads the signals, so the
 * effect writing the address rewrites it when one moves.
 */
export const { apply: applyLinkedViewer, query: viewerQuery } =
  linkedMolecule3DSettings(viewer);
