import { packLinkValue } from 'react-cheminfo/core';
import { DEFAULT_MOLECULE_3D_SETTINGS } from 'react-cheminfo/molecule3d';
import { beforeEach, expect, test, vi } from 'vitest';

import { setViewerSettings, state } from '../../state/index.ts';
import { formatRoute, parseAddress } from '../../utils/router.ts';
import { DEFAULT_LAYERS } from '../flags.ts';
import { applyRoute, currentRoute } from '../route.ts';

/** The address the state says it is on, in its canonical form. */
function address(): string {
  return formatRoute(currentRoute());
}

/** Apply an address exactly as the shell does on load or on a back button. */
function open(value: string): string {
  applyRoute(parseAddress(value));
  return address();
}

beforeEach(() => {
  // The layers are stored preferences, so one test's link would otherwise be
  // in force in the next.
  open(`/?flags=${DEFAULT_LAYERS.join(',')}`);
  setViewerSettings(DEFAULT_MOLECULE_3D_SETTINGS);
});

test('how the atoms are drawn travels with every page that draws them', () => {
  expect(open('/?molecule=ammonia&representation=spacefill&surface=1')).toBe(
    '/?molecule=ammonia&representation=spacefill&surface=1',
  );
  expect(state.preferences.viewer.representation.value).toBe('spacefill');
  expect(state.preferences.viewer.showSurface.value).toBe(true);
  // A preference: a link that names none leaves the visitor's own in force.
  expect(open('/viewer?structure=aspirin')).toBe(
    '/viewer?structure=aspirin&representation=spacefill&surface=1',
  );
  // A page without a 3D view leaves it out of its address.
  expect(open('/plane')).toBe('/plane');
});

test('a plain visit keeps a plain address', () => {
  expect(open('/')).toBe('/');
  expect(open('/crystals')).toBe('/crystals');
  expect(open('/plane')).toBe('/plane');
  expect(open('/cheatsheet')).toBe('/cheatsheet');
  expect(open('/about')).toBe('/about');
});

test('a link naming a setting already at its default writes it no more', () => {
  expect(open('/crystals?spaceGroup=225&setting=0&supercell=1')).toBe(
    '/crystals',
  );
  expect(open('/plane?planeGroup=p4m&tiles=4')).toBe('/plane');
  expect(open(`/?flags=${DEFAULT_LAYERS.join(',')}`)).toBe('/');
});

test('what each workbench is showing survives parse, apply and parse', () => {
  expect(open('/?molecule=ammonia&operation=C3')).toBe(
    '/?molecule=ammonia&operation=C3',
  );
  expect(
    open('/crystals?spaceGroup=14&setting=1&structure=urea&supercell=2'),
  ).toBe('/crystals?spaceGroup=14&setting=1&structure=urea&supercell=2');
  expect(open('/plane?planeGroup=p4g&motif=comma&tiles=6')).toBe(
    '/plane?planeGroup=p4g&motif=comma&tiles=6',
  );
});

test('the tolerance a molecule is read at travels with its link', () => {
  expect(open('/?molecule=ammonia&tolerance=0.25')).toBe(
    '/?molecule=ammonia&tolerance=0.25',
  );
  expect(state.view.molecules.tolerance.value).toBe(0.25);
  expect(open('/?tolerance=9')).toBe('/?tolerance=0.5');
  expect(open('/?tolerance=0.123')).toBe('/?tolerance=0.12');
  // A link that names none reads at the site's own.
  expect(open('/?molecule=ammonia')).toBe('/?molecule=ammonia');
  expect(state.view.molecules.tolerance.value).toBe(0.1);
});

test('a molecule a link carries whole takes the place of a library one', async () => {
  const token = await packLinkValue(
    '3\nwater\nO 0 0 0.117\nH 0 0.757 -0.469\nH 0 -0.757 -0.469',
  );
  expect(open(`/?molecule=ammonia&xyz=${token}&operation=C2`)).toBe(
    `/?xyz=${token}&operation=C2`,
  );
  expect(state.view.molecules.operation.value).toBe('C2');
  // Picking one of the library's own drops it.
  expect(open('/?molecule=ammonia')).toBe('/?molecule=ammonia');
  expect(state.view.molecules.xyz.value).toBeNull();
});

test('an entry in the path survives it too', () => {
  expect(open('/point-groups/c2v')).toBe('/point-groups/c2v');
  expect(open('/space-groups/225')).toBe('/space-groups/225');
  expect(open('/space-groups/14?setting=2')).toBe('/space-groups/14?setting=2');
  expect(open('/wallpaper/p4g')).toBe('/wallpaper/p4g');
  expect(open('/frieze/p1m1')).toBe('/frieze/p1m1');
  expect(open('/tutorial/mirror-planes')).toBe('/tutorial/mirror-planes');
  expect(open('/exercises/assign-c2v')).toBe('/exercises/assign-c2v');
});

test('a number a link asks for beyond the ceiling opens clamped', () => {
  expect(open('/crystals?spaceGroup=999&supercell=40')).toBe(
    '/crystals?spaceGroup=230&supercell=4',
  );
  expect(state.view.crystals.spaceGroupNumber.value).toBe(230);
  expect(state.view.crystals.supercell.value).toBe(4);
});

test('another space group drops the setting the last one was on', () => {
  open('/crystals?spaceGroup=15&setting=7');

  expect(state.view.crystals.settingIndex.value).toBe(7);

  expect(open('/crystals?spaceGroup=14')).toBe('/crystals?spaceGroup=14');
  expect(state.view.crystals.settingIndex.value).toBe(0);
});

test('the layers a link pins are the layers the class sees', () => {
  expect(open('/?flags=axes,labels')).toBe('/?flags=axes,labels');
  expect(state.preferences.flags.axes.value).toBe(true);
  expect(state.preferences.flags.mirrors.value).toBe(false);
  expect(state.preferences.flags.labels.value).toBe(true);

  expect(open('/?flags=none')).toBe('/?flags=none');
  expect(state.preferences.flags.axes.value).toBe(false);
});

test('a link that says nothing about the layers leaves them alone', () => {
  open('/?flags=axes');

  expect(open('/crystals')).toBe('/crystals?flags=axes');
  expect(state.preferences.flags.axes.value).toBe(true);
  expect(state.preferences.flags.mirrors.value).toBe(false);
});

test('an embedded link keeps its configuration across the round trip', () => {
  expect(open('/?embed=1&hide=intro,export')).toBe(
    '/?embed=1&hide=intro,export',
  );
  expect(state.view.embedded.value).toBe(true);
  expect(state.view.hidden.value).toStrictEqual(['intro', 'export']);

  // A bare switch, as a teacher retypes it, and a key the site cannot name.
  expect(open('/crystals?embed&hide=positions,sidebar')).toBe(
    '/crystals?embed=1&hide=positions',
  );
});

test('a page with no chrome is left with none when the link says so', () => {
  open('/about?embed=1');

  expect(state.view.embedded.value).toBe(true);
  expect(state.view.activeTab.value).toBe('about');

  open('/about');

  expect(state.view.embedded.value).toBe(false);
});

test('the share the tutorial row is divided at survives the round trip', () => {
  expect(open('/tutorial?split=30')).toBe('/tutorial?split=30');
  expect(state.view.tutorial.split.value).toBe(30);

  // A share no splitter could reach is brought back inside the range rather
  // than rejected: the address arrives from bookmarks and hand-edited slides.
  expect(open('/tutorial/bravais?split=995')).toBe(
    '/tutorial/bravais?split=80',
  );
  expect(state.view.tutorial.split.value).toBe(80);

  // Nonsense leaves the page at its own default, and writes nothing.
  expect(open('/tutorial?split=wide')).toBe('/tutorial');
  expect(state.view.tutorial.split.value).toBeNull();
});

test('a tutorial link that names no share stays a plain link', () => {
  open('/tutorial?split=30');

  expect(open('/tutorial')).toBe('/tutorial');
  expect(state.view.tutorial.split.value).toBeNull();
  // The share belongs to the tutorial, so no other page grows the parameter.
  expect(open('/cheatsheet?split=30')).toBe('/cheatsheet');
});

test('a structure named alone opens in the group its own file names', () => {
  open('/crystals?structure=quartz');

  expect(state.view.crystals.structureId.value).toBe('quartz');
  expect(state.view.crystals.spaceGroupNumber.value).toBe(154);
  expect(address()).toBe('/crystals?spaceGroup=154&structure=quartz');
});

test('a group named beside a structure is the one that is built', () => {
  open('/crystals?spaceGroup=221&structure=halite');

  expect(state.view.crystals.structureId.value).toBe('halite');
  expect(state.view.crystals.spaceGroupNumber.value).toBe(221);
});

test('what the viewer shows survives the round trip, and its defaults write nothing', () => {
  expect(open('/viewer')).toBe('/viewer');
  expect(open('/viewer?supercell=1&packing=molecules&bonds=all')).toBe(
    '/viewer',
  );
  expect(
    open(
      '/viewer?structure=aspirin&supercell=2&packing=cell&bonds=none&split=55',
    ),
  ).toBe(
    '/viewer?structure=aspirin&supercell=2&packing=cell&bonds=none&split=55',
  );
  expect(state.view.viewer.structureId.value).toBe('aspirin');
  expect(state.view.viewer.packing.value).toBe('cell');
  expect(state.view.viewer.bonds.value).toBe('none');
});

test('a viewer link with a packing nobody knows opens on whole molecules', () => {
  expect(open('/viewer?structure=naphthalene&packing=layers')).toBe(
    '/viewer?structure=naphthalene',
  );
  expect(state.view.viewer.packing.value).toBe('molecules');
});

test('a viewer link naming a CIF by address keeps it in the address', () => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => new Response('', { status: 404 })),
  );
  try {
    expect(
      open(
        '/viewer?cif=https%3A%2F%2Fcrystals.cheminfo.org%2Fv1%2Fentries%2F1%2Fcif',
      ),
    ).toBe(
      '/viewer?cif=https%3A%2F%2Fcrystals.cheminfo.org%2Fv1%2Fentries%2F1%2Fcif',
    );
    expect(state.view.viewer.cifUrl.value).toBe(
      'https://crystals.cheminfo.org/v1/entries/1/cif',
    );
  } finally {
    vi.unstubAllGlobals();
  }
  expect(open('/viewer')).toBe('/viewer');
  expect(state.view.viewer.cifUrl.value).toBeNull();
});
