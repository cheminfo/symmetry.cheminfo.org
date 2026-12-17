import { packLinkValue } from 'react-cheminfo/core';
import { toXyzText } from 'react-cheminfo/crystal3d';
import { beforeEach, expect, test } from 'vitest';

import type { MoleculeAtom } from '../../../data/molecules.ts';
import { moleculeById } from '../../../data/molecules.ts';
import { clearSource, selectMolecule, state } from '../../../state/index.ts';
import { analyseMolecule } from '../assignment.ts';
import {
  LINKED_MOLECULE_ID,
  linkedEntry,
  linkedMolecule,
  openLinkedMolecule,
} from '../linkedMolecule.ts';

/** Benzene as the library builds it, one hydrogen lifted out of the ring. */
function liftedBenzene(lift: number): MoleculeAtom[] {
  const benzene = moleculeById('benzene');
  if (benzene === undefined) throw new Error('the library has no benzene');
  const atoms = [...benzene.atoms];
  const index = atoms.findIndex((atom) => atom.element === 'H');
  const hydrogen = atoms[index];
  if (hydrogen === undefined) throw new Error('benzene has no hydrogen');
  const [x, y, z] = hydrogen.position;
  atoms[index] = { element: 'H', position: [x, y, z + lift] };
  return atoms;
}

beforeEach(() => {
  selectMolecule(null);
  clearSource(state.data.molecule);
});

test('a linked molecule is read, named and analysed on its own coordinates', async () => {
  const text = toXyzText(liftedBenzene(0.02), 'benzene');
  const token = await packLinkValue(text);
  const opened = openLinkedMolecule(token);
  expect(linkedMolecule()).toStrictEqual({ kind: 'loading' });
  await opened;
  expect(linkedMolecule()).toStrictEqual({
    kind: 'ready',
    name: 'benzene',
    text,
  });
  expect(state.data.molecule.id.value).toBe(LINKED_MOLECULE_ID);

  const entry = linkedEntry('benzene', text);
  expect(entry.formula).toBe('C6H6');
  expect(entry.atoms).toHaveLength(12);
  // The point of a link: the group depends on how closely it is read.
  expect(analyseMolecule(entry, 0.1).detection.group).toBe('D6h');
  expect(analyseMolecule(entry, 0.01).detection.group).toBe('Cs');
});

test('a file that names nothing is still called something', async () => {
  const text = toXyzText(liftedBenzene(0), '');
  await openLinkedMolecule(await packLinkValue(text));
  expect(linkedMolecule()).toStrictEqual({
    kind: 'ready',
    name: 'Molecule from a link',
    text,
  });
});

test('a link that carries no molecule says why, and keeps nothing', async () => {
  await openLinkedMolecule('not-a-token');
  expect(linkedMolecule()).toStrictEqual({
    kind: 'failed',
    message: 'This link carries no molecule that can be read.',
  });
  expect(state.data.molecule.text.value).toBe('');

  await openLinkedMolecule(await packLinkValue({ atoms: [] }));
  expect(linkedMolecule()).toStrictEqual({
    kind: 'failed',
    message: 'This link carries no molecule that can be read.',
  });

  await openLinkedMolecule(await packLinkValue('3\nwater\nO 0 0 0'));
  expect(linkedMolecule()).toStrictEqual({
    kind: 'failed',
    message:
      'The molecule of this link could not be read: the file counts 3 atoms and holds 1.',
  });
});

test('a link with more atoms than a group is read for is refused', async () => {
  const lines = ['201', 'chain'];
  for (let index = 0; index < 201; index++) lines.push(`C ${index * 1.5} 0 0`);
  await openLinkedMolecule(await packLinkValue(lines.join('\n')));
  expect(linkedMolecule()).toStrictEqual({
    kind: 'failed',
    message:
      'This link carries 201 atoms, and the workbench reads a group for at most 200.',
  });
});

test('picking a molecule of the library supersedes a link still being read', async () => {
  const token = await packLinkValue(toXyzText(liftedBenzene(0), 'benzene'));
  const opened = openLinkedMolecule(token);
  selectMolecule('ammonia');
  await opened;
  expect(linkedMolecule()).toBeNull();
  expect(state.view.molecules.moleculeId.value).toBe('ammonia');
  expect(state.view.molecules.xyz.value).toBeNull();
});
