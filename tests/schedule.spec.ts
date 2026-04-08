import { test, expect } from '@playwright/test';

test.describe('Schedule Builder E2E', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to the app
    await page.goto('/');
    // Wait for the initialization to complete
    await expect(page.locator('h1')).toContainText('KCD NEW YORK');
  });

  test('should load data from the Excel API with real titles', async ({ page }) => {
    const queue = page.locator('.unassigned-queue');
    await expect(page.getByText('Unassigned Proposals')).toBeVisible();

    // Verify session titles are not "Untitled"
    const firstSessionTitle = queue.locator('.title-text').first();
    const text = await firstSessionTitle.innerText();
    expect(text).not.toEqual('UNTITLED');
  });

  test('should render the KCD 2026 Timeline correctly', async ({ page }) => {
    // Verify time slots
    await expect(page.getByText('08:00 AM')).toBeVisible();
    await expect(page.getByText('09:00 AM')).toBeVisible(); 
    await expect(page.getByText('04:30 PM')).toBeVisible();

    // Verify room columns
    const roomHeader = page.locator('.room-header-container h3').filter({ hasText: /THE FORUM|THE EAST HUB|MEZZANINE/ }).first();
    await expect(roomHeader).toBeVisible();
  });

  test('should manage spaces (Add/Delete)', async ({ page }) => {
    await page.getByRole('button', { name: 'Spaces' }).click();
    await expect(page.getByText('Venue Configurations')).toBeVisible();

    // Add a new room
    await page.locator('.add-room-btn').click();
    await page.fill('#room-name', 'Testing Room');
    await page.fill('#room-activity', 'Session, Workshop');
    await page.locator('.save-config-btn').click();
    await expect(page.locator('.room-name-header').filter({ hasText: 'Testing Room' })).toBeVisible();

    // Verify column in timeline
    await page.getByRole('button', { name: 'Timeline' }).click();
    await expect(page.locator('.room-header-container h3').filter({ hasText: 'Testing Room' })).toBeVisible();

    // Delete the room
    await page.getByRole('button', { name: 'Spaces' }).click();
    page.once('dialog', dialog => dialog.accept());
    const card = page.locator('.venue-card:has(.room-name-header:has-text("Testing Room"))');
    await card.locator('.delete-room-btn').click();
    await expect(page.locator('.room-name-header').filter({ hasText: 'Testing Room' })).not.toBeVisible();
  });

  test('should execute Balanced Fill logic', async ({ page }) => {
    const emptySlots = page.locator('.assign-trigger-btn');
    const initialEmptyCount = await emptySlots.count();
    await page.getByRole('button', { name: 'Balanced Fill' }).click();
    await page.waitForTimeout(2000); 
    const finalEmptyCount = await emptySlots.count();
    expect(finalEmptyCount).toBeLessThan(initialEmptyCount);
  });

  test('should spotlight a speaker', async ({ page }) => {
    // Fill one slot first to have a speaker to click
    await page.getByRole('button', { name: 'Smart Fill' }).click();
    await page.waitForTimeout(1000);
    
    // Wait for and click on a speaker in an assigned card
    const card = page.locator('.occupied-slot').first();
    const speakerDetail = card.locator('.speaker-detail-btn');
    await speakerDetail.click();

    // Verify Speaker Spotlight modal (Panelist Overview)
    await expect(page.getByText('Panelist Overview')).toBeVisible();
    await page.locator('.close-spotlight-btn').click();
    await expect(page.getByText('Panelist Overview')).not.toBeVisible();
  });

  test('should manually assign and remove a session', async ({ page }) => {
    // Click Assign on an empty slot
    const emptySlot = page.locator('.assign-trigger-btn').first();
    await emptySlot.click();
    
    // Verify modal heading
    await expect(page.getByRole('heading', { name: 'Assign Session' })).toBeVisible();
    
    // Select the first proposal in the modal
    const proposal = page.locator('.modal-session-title').first();
    const proposalTitle = await proposal.innerText();
    
    // Accept CoC and Assign
    await page.locator('.coc-checkbox').first().check();
    await page.locator('.assign-btn').first().click();
    
    // Verify slot is now occupied
    await expect(page.locator('.occupied-slot .session-title').filter({ hasText: proposalTitle }).first()).toBeVisible();
    
    // Remove the session using the X button on the card
    const card = page.locator('.occupied-slot:has(.session-title:has-text("' + proposalTitle + '"))').first();
    const closeBtn = card.locator('.remove-btn');
    await closeBtn.click();
    await expect(page.locator('.occupied-slot .session-title').filter({ hasText: proposalTitle })).not.toBeVisible();
  });

  test('should show ranking leaderboard in results view', async ({ page }) => {
    // Click the Results button in the navigation header
    await page.locator('nav').getByRole('button', { name: 'Results' }).click();
    await page.waitForTimeout(2000); // Wait for AnimatePresence
    await expect(page.locator('.leaderboard-title')).toBeVisible({ timeout: 10000 });
    
    // Check for sessions
    const sessionCount = await page.locator('.leaderboard-row').count();
    expect(sessionCount).toBeGreaterThan(0);
  });
});
