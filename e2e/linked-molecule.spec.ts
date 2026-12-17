/**
 * A molecule another page of the family hands over, packed in `?xyz=` as the
 * 3D viewer's symmetry badge packs it, opens on the workbench at the tolerance
 * the link names, and the slider reads it again.
 */

import { expect, test } from '@playwright/test';
import { packLinkValue } from 'react-cheminfo/core';

// Playwright's stock thirty seconds is a page's own time; several run at once
// against the one server behind them.
test.describe.configure({ timeout: 60_000 });

/**
 * Benzene in the plane of its ring, one hydrogen lifted out of it.
 * @param lift - How far the hydrogen is lifted, in ångström.
 * @returns The XYZ text.
 */
function liftedBenzene(lift: number): string {
  const lines = ['12', 'benzene'];
  for (let index = 0; index < 12; index++) {
    const angle = ((index % 6) * Math.PI) / 3;
    const radius = index < 6 ? 1.397 : 2.481;
    const x = (radius * Math.cos(angle)).toFixed(6);
    const y = (radius * Math.sin(angle)).toFixed(6);
    const z = index === 6 ? lift : 0;
    lines.push(`${index < 6 ? 'C' : 'H'} ${x} ${y} ${z}`);
  }
  return lines.join('\n');
}

test('a molecule a link carries is read at the tolerance it names', async ({
  page,
}) => {
  const token = await packLinkValue(liftedBenzene(0.02));
  const workbench = page.getByTestId('page-molecules');

  await page.goto(`/?xyz=${token}&tolerance=0.01`);
  await expect(workbench.locator('.mol-verdict')).toHaveText('Cs2 operations');
  await expect(workbench.getByText('Read at 0.01 Å')).toBeVisible();
  // Not one of the library's own, so the library marks none of its own.
  await expect(workbench.locator('[aria-selected="true"]')).toHaveCount(0);

  // Read at the site's own tolerance, the lifted hydrogen is back in the ring.
  await page.goto(`/?xyz=${token}`);
  await expect(workbench.locator('.mol-verdict')).toHaveText(
    'D6h24 operations',
  );

  const slider = workbench.getByRole('slider', {
    name: 'Tolerance, in ångström',
  });
  await slider.focus();
  await slider.press('ArrowRight');
  await expect(workbench.getByText('Read at 0.11 Å')).toBeVisible();
  await expect
    .poll(() => new URL(page.url()).searchParams.get('tolerance'))
    .toBe('0.11');
  expect(new URL(page.url()).searchParams.get('xyz')).toBe(token);
});

test('a link whose molecule cannot be read says so, and opens the library', async ({
  page,
}) => {
  await page.goto('/?xyz=not-a-token');
  const workbench = page.getByTestId('page-molecules');
  await expect(
    workbench.getByText('The molecule of this link was not opened'),
  ).toBeVisible();
  await expect(workbench.locator('.mol-verdict')).toHaveText('C2v4 operations');
});
