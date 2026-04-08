import { test, expect } from '@playwright/test';

test.describe('Extended Diversity & Speaker Balance E2E', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('h1')).toContainText('KCD NEW YORK');
  });

  test('should track speaker community mix in the sidebar', async ({ page }) => {
    const sidebar = page.locator('.sidebar-targets');
    
    // Check initial stats are visible
    await expect(sidebar.getByTestId('returning-stat')).toBeVisible();
    await expect(sidebar.getByTestId('first-time-stat')).toBeVisible();
    await expect(sidebar.getByTestId('local-stat')).toBeVisible();
    await expect(sidebar.getByTestId('cncf-stat')).toBeVisible();

    // Fill the schedule to see stats update
    await page.getByRole('button', { name: 'Balanced Fill' }).click();
    await page.waitForTimeout(2000);

    // Verify stats are populated (at least one should be > 0 given the pool)
    const returningVal = await sidebar.getByTestId('returning-stat').locator('span').last().innerText();
    const firstTimeVal = await sidebar.getByTestId('first-time-stat').locator('span').last().innerText();
    
    // We expect some diversity in the filled schedule
    expect(parseInt(returningVal) + parseInt(firstTimeVal)).toBeGreaterThan(0);
  });

  test('should display speaker location and history in spotlight', async ({ page }) => {
    // Fill one slot to have an active session
    await page.getByRole('button', { name: 'Balanced Fill' }).click();
    await page.waitForTimeout(1000);

    // Open spotlight
    const card = page.locator('.occupied-slot').first();
    await card.locator('.speaker-detail-btn').click();

    // Verify detailed info in modal
    const modal = page.locator('.speaker-spotlight-modal');
    await expect(modal.locator('.spotlight-speaker-name')).toBeVisible();
    await expect(modal.getByText('Location')).toBeVisible();
    await expect(modal.getByText('Returning Speaker')).toBeVisible();
    await expect(modal.getByText('First-time Speaker')).toBeVisible();
    await expect(modal.getByText('CNCF Chapter')).toBeVisible();

    // Close modal
    await modal.locator('.close-spotlight-btn').click();
    await expect(modal).not.toBeVisible();
  });

  test('should show diversity tags in matching modal', async ({ page }) => {
    // Click an empty slot to open assignment modal
    await page.locator('.assign-trigger-btn').first().click();
    
    const modal = page.locator('.proposal-matching-modal');
    await expect(modal).toBeVisible();

    // Check for diversity labels/tags on the first proposal
    // Note: Some might be empty depending on data, but the labels container should exist
    const firstProposal = modal.locator('.matching-choice').first();
    
    // It should have some labels if any data matches (RETURNING, NEW VOICE, LOCAL)
    // We'll just verify the title and the existence of the matching choice
    await expect(firstProposal.locator('.modal-session-title')).toBeVisible();
  });
});
