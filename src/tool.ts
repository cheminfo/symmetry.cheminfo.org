/**
 * What the site is to a page that frames its viewer — a drawing on
 * draw.cheminfo.org, a document on write.cheminfo.org — in the terms of the
 * host protocol (`react-cheminfo/host`).
 *
 * One value goes back, when a host asks: the figure, the crystal as it stands
 * on screen. One comes in: one of those figures, handed back on
 * `FIGURE_INPUT`, which opens on the viewer with its file, its cells and its
 * camera.
 */

import { figureTool } from 'react-cheminfo/host';

import { openViewerFigure } from './components/cif/viewerSource.ts';
import { readCrystalFigure } from './figure/crystalFigure.ts';
import { SCREEN } from './figure/figurePage.ts';

/** What every picture the site hands back carries, so it opens again. */
export const toolFigureStates = SCREEN.states;

/**
 * The site as `hello` announces it, what it hands back — the figure, rendered
 * the moment a host asks — and how a document a host sends is taken: one of
 * the site's figures opens on the viewer as it was drawn, a document without
 * one changes nothing, and a figure carrying no crystal this version reads
 * changes nothing either.
 */
export const {
  tool: TOOL,
  outputs: TOOL_OUTPUTS,
  load: loadFromHost,
} = figureTool({
  name: 'symmetry',
  figure: SCREEN.svg,
  open: (states) => openViewerFigure(readCrystalFigure(states)),
});
