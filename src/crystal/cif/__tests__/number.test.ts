import { parseCifNumber } from 'react-cheminfo/crystal';
import { expect, test } from 'vitest';

import { formatNumber } from '../number.ts';

test('formatNumber reads back as the same double', () => {
  const values = [0, 0.5, 5.6402, 3.61491, 0.333333, -0.0625, 1e-7, 1 / 3];
  for (const value of values) {
    expect(parseCifNumber(formatNumber(value))?.value).toBe(value);
  }
  expect(formatNumber(-0)).toBe('0');
  expect(formatNumber(6.709)).toBe('6.709');
});
