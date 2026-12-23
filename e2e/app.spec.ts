import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('adds an application and still has it after a reload', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Add an application' }).click();
  await page.getByRole('textbox', { name: 'Company' }).fill('Wren Audio');
  await page.getByRole('textbox', { name: 'Role' }).fill('Frontend Engineer');
  await page.getByRole('button', { name: 'Add application', exact: true }).click();
  await expect(page.getByRole('dialog')).toBeHidden();
  await page.reload();
  await expect(page.getByRole('button', { name: /Wren Audio/ })).toBeVisible();
});

test('refuses a file that is not a backup and changes nothing', async ({ page }) => {
  await page.goto('/');
  const rows = page.getByRole('heading', { level: 2 });
  const before = await rows.count();
  await page.getByLabel('Backup file').setInputFiles({ name: 'notes.json', mimeType: 'application/json', buffer: Buffer.from('{}') });
  await expect(page.getByRole('alert')).toContainText("notes.json isn't a Crickets backup");
  await expect(rows).toHaveCount(before);
});

test('fits a phone without sideways scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/');
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`has no accessibility violations axe can find (${colorScheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto('/');
    await page.getByRole('button', { name: /^Oatfield/ }).click();
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    await page.getByRole('button', { name: 'Add an application' }).click();
    expect((await new AxeBuilder({ page }).include('dialog').analyze()).violations).toEqual([]);
  });
}
