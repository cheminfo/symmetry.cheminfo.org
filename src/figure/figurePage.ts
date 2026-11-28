/**
 * Where the host protocol, which lives as long as the shell (`tool.ts`), meets
 * the viewer page, which mounts only while it is open: the page says how its
 * figure is taken, and a camera a figure carried waits here for the page to
 * draw its crystal.
 */

import { signal } from '@preact/signals-react';
import { createScreenFigure } from 'react-cheminfo/host';
import type { Molecule3DCamera } from 'react-cheminfo/molecule3d';

/** The figure of the page on screen: the viewer registers how it is taken. */
export const SCREEN = createScreenFigure();

/**
 * The camera of the figure a host handed back last, for the page to put back
 * when it draws that figure's crystal.
 */
export const figureCamera = signal<Molecule3DCamera | null>(null);
