import { test, expect } from '@playwright/test';

test.describe('Global Theme Toggle', () => {
  test('Theme toggles between dark and light mode and persists across pages', async ({ page }) => {
    // 1. Navigate to the home page
    await page.goto('/');

    // 2. Verify default state is dark mode (html should NOT have 'light' class)
    const htmlElement = page.locator('html');
    await expect(htmlElement).not.toHaveClass(/light/);

    // 3. Find and click the theme toggle button to switch to Light mode
    // We locate it by checking for the 'Switch to light mode' accessible name
    const toggleToLightBtn = page.getByRole('button', { name: /Switch to light mode/i });
    await expect(toggleToLightBtn).toBeVisible();
    await toggleToLightBtn.click();

    // 4. Verify that the 'light' class is now applied to the HTML element
    await expect(htmlElement).toHaveClass(/light/);

    // 5. Verify localStorage is updated to 'light'
    let themeStorage = await page.evaluate(() => window.localStorage.getItem('360jobai-theme'));
    expect(themeStorage).toBe('light');

    // 6. Navigate to another page (e.g., /jobs) to test persistence
    await page.goto('/jobs');

    // 7. Verify the theme is still 'light' after navigation
    await expect(htmlElement).toHaveClass(/light/);
    
    // Check localStorage again to ensure it persisted through page load
    themeStorage = await page.evaluate(() => window.localStorage.getItem('360jobai-theme'));
    expect(themeStorage).toBe('light');

    // 8. Find and click the theme toggle button to switch back to Dark mode
    // Now it should be labeled 'Switch to dark mode'
    const toggleToDarkBtn = page.getByRole('button', { name: /Switch to dark mode/i });
    await expect(toggleToDarkBtn).toBeVisible();
    await toggleToDarkBtn.click();

    // 9. Verify the 'light' class is removed
    await expect(htmlElement).not.toHaveClass(/light/);

    // 10. Verify localStorage is updated back to 'dark'
    themeStorage = await page.evaluate(() => window.localStorage.getItem('360jobai-theme'));
    expect(themeStorage).toBe('dark');
  });
});
