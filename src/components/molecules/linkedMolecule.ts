/**
 * A molecule a link carries whole, as `?xyz=`: the atoms another page of the
 * family had on screen, packed by its 3D viewer, so the group is assigned here
 * on exactly those coordinates rather than on an idealised copy.
 *
 * The text lands in `data.molecule`; `view.molecules.xyz` keeps the token, so
 * the address goes on naming the molecule as long as it is on screen.
 */

import { batch } from '@preact/signals-react';
import { MF } from 'mf-parser';
import { errorMessage, unpackLinkValue } from 'react-cheminfo/core';
import { readXyzText } from 'react-cheminfo/crystal3d';

import type { MoleculeEntry } from '../../data/molecules.ts';
import { failLoad, setLoaded, startLoad, state } from '../../state/index.ts';

/** The id a linked molecule carries, which no library molecule has. */
export const LINKED_MOLECULE_ID = 'link';

/**
 * The most atoms a link may hand the workbench: the most the family's 3D
 * viewer reads a group for, so a link it wrote is never refused here.
 */
export const MAX_LINKED_ATOMS = 200;

/** What a linked molecule is called when its file names nothing. */
const UNNAMED = 'Molecule from a link';

/** What the workbench shows of a link, read off the state. */
export type LinkedMolecule =
  | { readonly kind: 'loading' }
  | { readonly kind: 'failed'; readonly message: string }
  | { readonly kind: 'ready'; readonly name: string; readonly text: string };

/**
 * Where the molecule a link carries stands. Reads signals.
 * @returns `null` while a library molecule is on screen.
 */
export function linkedMolecule(): LinkedMolecule | null {
  if (state.view.molecules.xyz.value === null) return null;
  const source = state.data.molecule;
  const status = source.status.value;
  if (status === 'error') {
    return { kind: 'failed', message: source.error.value ?? '' };
  }
  if (status !== 'ready') return { kind: 'loading' };
  return { kind: 'ready', name: source.name.value, text: source.text.value };
}

/**
 * Unpack the molecule a link carries and put it on the workbench: what `?xyz=`
 * asks for. Until it is read the page says so; a token that cannot be read
 * leaves the sentence saying why. Picking a molecule of the library, or
 * another link, supersedes it.
 * @param token - What `?xyz=` holds.
 * @returns Once it is on screen, or has failed.
 */
export async function openLinkedMolecule(token: string): Promise<void> {
  batch(() => {
    state.view.molecules.xyz.value = token;
    state.view.molecules.operation.value = null;
    startLoad(state.data.molecule, LINKED_MOLECULE_ID, UNNAMED);
  });
  const read = readLinkedValue(await unpackLinkValue(token));
  if (state.view.molecules.xyz.peek() !== token) return;
  if (typeof read === 'string') {
    failLoad(state.data.molecule, read);
    return;
  }
  setLoaded(state.data.molecule, LINKED_MOLECULE_ID, read.name, read.text);
}

/**
 * The library entry a linked molecule is analysed as.
 * @param name - What it is called.
 * @param text - Its XYZ text, already read once by {@link openLinkedMolecule}.
 * @returns The entry; the group is whatever the coordinates say.
 */
export function linkedEntry(name: string, text: string): MoleculeEntry {
  const { atoms } = readXyzText(text);
  return {
    id: LINKED_MOLECULE_ID,
    name,
    formula: formulaOf(atoms),
    pointGroup: '',
    why: 'A computed structure is never exactly symmetric: the tolerance decides how much of its symmetry is read.',
    atoms,
    geometrySource:
      'Coordinates from a link, exactly as the page that wrote it had them.',
  };
}

/**
 * What a link's value holds, or the sentence saying why it holds nothing.
 * @param value - The unpacked value, `undefined` for a token nothing unpacks.
 * @returns The name and the text, or the reason.
 */
function readLinkedValue(
  value: unknown,
): { name: string; text: string } | string {
  if (typeof value !== 'string') {
    return 'This link carries no molecule that can be read.';
  }
  try {
    const { atoms, comment } = readXyzText(value);
    if (atoms.length > MAX_LINKED_ATOMS) {
      return `This link carries ${atoms.length} atoms, and the workbench reads a group for at most ${MAX_LINKED_ATOMS}.`;
    }
    return { name: comment === '' ? UNNAMED : comment, text: value };
  } catch (error) {
    return `The molecule of this link could not be read: ${errorMessage(error)}`;
  }
}

/**
 * The formula of a set of atoms, in Hill order.
 * @param atoms - The atoms.
 * @returns The formula, as `react-mf` draws it.
 */
function formulaOf(atoms: MoleculeEntry['atoms']): string {
  const counts = new Map<string, number>();
  for (const atom of atoms) {
    counts.set(atom.element, (counts.get(atom.element) ?? 0) + 1);
  }
  let text = '';
  for (const [element, count] of counts) text += `${element}${count}`;
  try {
    return new MF(text).toMF();
  } catch {
    return text;
  }
}
