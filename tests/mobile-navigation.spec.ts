import { test, expect } from '@playwright/test';

test.describe('Mobile Navigation', () => {
  // Use a mobile viewport for these tests
  test.use({ viewport: { width: 375, height: 667 } });

  test('Hamburger menu opens and navigates correctly on mobile', async ({ page }) => {
    // 1. Navigate to the home page
    await page.goto('/');

    // 2. Verify desktop navigation links are not visible
    // The desktop nav wrapper has 'hidden md:flex'
    // We can check if a desktop-specific link is hidden
    const desktopNav = page.locator('nav.hidden.md\\:flex');
    if (await desktopNav.count() > 0) {
       await expect(desktopNav).toBeHidden();
    }

    // 3. Find and click the hamburger menu
    // We can locate it by finding the button that contains the lucide-menu svg
    const hamburgerBtn = page.locator('button:has(svg.lucide-menu)');
    await expect(hamburgerBtn).toBeVisible();
    await hamburgerBtn.click();

    // 4. Verify the mobile sheet opens
    // Radix UI Dialog uses role="dialog"
    const mobileSheet = page.locator('div[role="dialog"]');
    await expect(mobileSheet).toBeVisible();

    // 5. Verify mobile navigation links are present
    // Let's click on the "Jobs" link inside the mobile sheet
    // Using a specific locator to ensure we click the one inside the dialog
    const jobsLink = mobileSheet.getByRole('link', { name: 'Jobs', exact: true });
    await expect(jobsLink).toBeVisible();
    
    // 6. Click the link and verify navigation and sheet closure
    await jobsLink.click();
    
    // The URL should change
    await page.waitForURL('**/jobs*');
    expect(page.url()).toContain('/jobs');

    // The sheet should close automatically after a link is clicked
    await expect(mobileSheet).toBeHidden({ timeout: 5000 });
  });

  test('Hamburger menu is hidden on desktop viewport', async ({ page }) => {
    // Navigate to home
    await page.goto('/');
    
    // Change to desktop viewport
    await page.setViewportSize({ width: 1280, height: 720 });
    
    // The hamburger button should not be visible on desktop
    const hamburgerBtn = page.locator('button:has(svg.lucide-menu)');
    await expect(hamburgerBtn).toBeHidden();
    
    // Desktop navigation should be visible (if it exists)
    // We can just verify the hamburger is hidden, which is the main goal.
  });
});
