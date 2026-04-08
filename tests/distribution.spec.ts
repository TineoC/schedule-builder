import { test, expect } from '@playwright/test';

test.describe('Schedule Distribution and Analytics', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('h1')).toContainText('KCD NEW YORK');
  });

  test('should show analytics with CFP data when no sessions are scheduled', async ({ page }) => {
    await page.getByRole('button', { name: 'Analytics' }).click();
    await expect(page.getByText('Gender Diversity')).toBeVisible();
    await expect(page.getByText('Company Mix')).toBeVisible();
    
    // Check that values are populated (not just 0%)
    const diversityValue = await page.locator('.analytics-view p').first().innerText();
    expect(diversityValue).not.toEqual('0.0%');
    expect(diversityValue).not.toEqual('NaN%');
  });

  test('should show distribution targets in the timeline view', async ({ page }) => {
    const sidebar = page.locator('.sidebar-targets');
    await expect(sidebar.getByText('Distribution Targets')).toBeVisible();
    
    // Verify some target names (from Excel Distribution sheet)
    await expect(sidebar.locator('.label-name').filter({ hasText: 'Session' }).first()).toBeVisible();
    await expect(sidebar.locator('.label-name').filter({ hasText: 'Workshop' }).first()).toBeVisible();
  });

  test('should update distribution tracker when a session is assigned', async ({ page }) => {
    // Get initial count for "Session" in the sidebar targets
    const sessionTracker = page.locator('.target-row[data-type="Session"]');
    const initialText = await sessionTracker.locator('.count-text').innerText();
    const initialCount = parseInt(initialText.split(' / ')[0]);

    // Perform an assignment
    await page.getByRole('button', { name: 'Balanced Fill' }).click();
    await page.waitForTimeout(2000);

    // Verify count increased
    const finalText = await sessionTracker.locator('.count-text').innerText();
    const finalCount = parseInt(finalText.split(' / ')[0]);
    expect(finalCount).toBeGreaterThan(initialCount);
  });

  test('should enforce space constraints on drag and drop', async ({ page }) => {
    // Configure a room to only allow "Workshop"
    await page.getByRole('button', { name: 'Spaces' }).click();
    const forumCard = page.locator('.venue-card').filter({ hasText: /FORUM/i });
    await forumCard.locator('.configure-room-btn').click();
    
    // In the modal, uncheck everything except Workshop
    const checkboxes = page.locator('input[type="checkbox"]');
    for (let i = 0; i < await checkboxes.count(); i++) {
        const checkbox = checkboxes.nth(i);
        if (await checkbox.isChecked()) {
            await checkbox.click();
        }
    }
    // Check "Workshop"
    await page.locator('label:has-text("Workshop")').click();
    await page.getByRole('button', { name: 'Save Config' }).click();

    // Go back to timeline
    await page.getByRole('button', { name: 'Timeline' }).click();

    // In the matching modal for THE FORUM, only "Workshop" sessions should be visible
    const emptySlot = page.locator('.slot-container[data-room*="FORUM" i]').locator('.assign-trigger-btn').first();
    await emptySlot.click();
    
    await expect(page.getByText('Assign Session')).toBeVisible();
    
    const modalContent = page.locator('.matching-proposal-list');
    // Verify "Session" type tags are not present if they don't match Workshop
    await expect(modalContent.locator('.modal-type-tag').filter({ hasText: 'Session' })).toHaveCount(0);
    await expect(modalContent.locator('.modal-type-tag').filter({ hasText: 'Workshop' }).first()).toBeVisible();
  });
});
