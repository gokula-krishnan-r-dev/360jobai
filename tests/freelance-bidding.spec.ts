import { test, expect } from '@playwright/test';

test.describe('Freelance Bidding Flow', () => {
  test('Complete flow: View Project -> Fill Bid -> Submit Proposal', async ({ page }) => {
    // 1. Mock authentication as a Freelancer (job seeker role is usually used for both in this app)
    await page.addInitScript(() => {
      const mockSession = {
        access_token: 'fake-jwt-token',
        token_type: 'bearer',
        expires_in: 3600,
        expires_at: Math.floor(Date.now() / 1000) + 3600,
        refresh_token: 'fake-refresh-token',
        user: {
          id: 'freelancer-user-id',
          aud: 'authenticated',
          role: 'authenticated',
          email: 'freelancer@test.com',
          user_metadata: { role: 'job_seeker' },
        },
      };
      window.localStorage.setItem('sb-cgllthcndpakmetixgyq-auth-token', JSON.stringify(mockSession));
    });

    // 2. Mock profiles API for the freelancer
    await page.route('**/rest/v1/profiles*', async route => {
      if (route.request().method() === 'GET') {
        await route.fulfill({
          status: 200,
          json: [{
            id: 'freelancer-user-id',
            role: 'job_seeker',
            full_name: 'Pro Freelancer',
            verified: true
          }]
        });
      } else {
        await route.continue();
      }
    });

    // 3. Mock the freelance project API
    await page.route('**/rest/v1/freelance_projects*', async route => {
      if (route.request().method() === 'GET') {
        await route.fulfill({
          status: 200,
          json: [{
            id: 'mock-freelance-project',
            employer_id: 'employer-1',
            title: 'Build a Next.js Landing Page',
            description: 'We need a high quality landing page...',
            budget_min: 1000,
            budget_max: 3000,
            currency: 'USD',
            status: 'open',
            skills: ['React', 'Next.js', 'Tailwind'],
            created_at: new Date().toISOString(),
            employer: { company_name: 'Startup Inc', avatar_url: null }
          }]
        });
      } else {
        await route.continue();
      }
    });

    // 4. Mock the freelance bids API (both GET for existing bids and POST for the new bid)
    await page.route('**/rest/v1/freelance_bids*', async route => {
      if (route.request().method() === 'GET') {
        // Assume no existing bids from this user yet
        await route.fulfill({ status: 200, json: [] });
      } else if (route.request().method() === 'POST') {
        // Mock successful bid creation
        const body = route.request().postDataJSON();
        await route.fulfill({ status: 201, json: [{ id: 'new-bid-123', ...body }] });
      } else {
        await route.continue();
      }
    });

    // 5. Navigate to the project detail page
    await page.goto('/freelance/mock-freelance-project');
    
    // Wait for project title to render
    await expect(page.locator('h1', { hasText: 'Build a Next.js Landing Page' })).toBeVisible();

    // 6. Fill the bid form
    await page.fill('input[placeholder="e.g. 8000"]', '2500'); // Bid amount
    await page.fill('input[placeholder="e.g. 14"]', '7');      // Delivery days
    await page.fill('textarea[placeholder*="Explain your approach"]', 'I have built over 20 Next.js landing pages. I can deliver this perfectly.'); // Proposal
    await page.fill('input[placeholder="https://yourportfolio.com"]', 'https://myportfolio.dev'); // Portfolio

    // 7. Submit the bid
    await page.getByRole('button', { name: /Submit Proposal/i }).click();

    // 8. Verify the bid is marked as submitted successfully
    // Looking for the "Update Your Proposal" button or a success indicator
    await expect(page.getByRole('button', { name: /Update Your Proposal/i }).first()).toBeVisible({ timeout: 5000 }).catch(async () => {
      // If it doesn't show "Update Your Proposal", check if the "Submit Proposal" button is disabled
      // Or check for a toast (assuming Sonner toast appears)
      const toast = page.locator('[data-sonner-toast]');
      await expect(toast).toBeVisible({ timeout: 5000 });
    });
  });
});
