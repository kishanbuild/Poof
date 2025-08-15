import { test, expect } from '@playwright/test';

test('landing -> create room CTA', async ({ page }) => {
  await page.goto('/');
  // Assumes CTA button has text like Start or similar; adjust selector accordingly
  const button = await page.getByRole('button', { name: /start/i });
  await button.click();
  await expect(page).toHaveURL(/\/chat\/create/);
});
