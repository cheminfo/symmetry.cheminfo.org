import {
  POINT_GROUPS,
  operationDisplayNames,
  operationNames,
  operationsOf,
} from 'react-cheminfo/point-groups';
import { expect, test } from 'vitest';

import { groupOperationNames } from '../names.ts';

test('the workbench, the catalogue and the exercise validator name alike', () => {
  // An exercise answer, a `?operation=` link and a catalogue listing are three
  // spellings of one name, so they are one function.
  let checked = 0;
  for (const group of POINT_GROUPS) {
    if (!Number.isFinite(group.order)) continue;
    const expected = groupOperationNames(group.id);
    expect(operationNames(operationsOf(group.id)), group.id).toStrictEqual(
      expected,
    );
    expect(
      operationDisplayNames(operationsOf(group.id)),
      group.id,
    ).toStrictEqual(expected);
    checked++;
  }
  expect(checked).toBe(51);
});
