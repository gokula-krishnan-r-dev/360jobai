import { test, expect } from '@playwright/test';

test.describe('Employer Job Posting Flow', () => {
  test('Complete flow: Navigate to Dashboard -> Post Job -> Fill Form -> Submit', async ({ page }) => {
    // 1. Mock authentication as Employer
    // We can inject localStorage directly to bypass the login page completely and mock Supabase session
    await page.addInitScript(() => {
      const mockSession = {
        access_token: 'fake-jwt-token',
        token_type: 'bearer',
        expires_in: 3600,
        expires_at: Math.floor(Date.now() / 1000) + 3600,
        refresh_token: 'fake-refresh-token',
        user: {
          id: 'employer-user-id',
          aud: 'authenticated',
          role: 'authenticated',
          email: 'employer@test.com',
          user_metadata: { role: 'employer' },
        },
      };
      // Supabase stores session in local storage like sb-<project-id>-auth-token
      window.localStorage.setItem('sb-cgllthcndpakmetixgyq-auth-token', JSON.stringify(mockSession));
    });

    // 2. Mock profiles API for employer
    await page.route('**/rest/v1/profiles*', async route => {
      if (route.request().method() === 'GET') {
        await route.fulfill({
          status: 200,
          json: [{
            id: 'employer-user-id',
            role: 'employer',
            company_name: 'Tech Innovators',
            verified: true
          }]
        });
      } else {
        await route.continue();
      }
    });

    // 3. Mock jobs API to simulate fetching empty jobs and successful POST
    let postedJobs: any[] = [];
    await page.route('**/rest/v1/jobs*', async route => {
      if (route.request().method() === 'GET') {
        // Return jobs (initially empty, then populated after POST)
        await route.fulfill({ status: 200, json: postedJobs });
      } else if (route.request().method() === 'POST') {
        // Mock successful creation
        const body = route.request().postDataJSON();
        const newJob = { id: 'new-job-123', ...body };
        postedJobs.push(newJob);
        await route.fulfill({ status: 201, json: [newJob] });
      } else {
        await route.continue();
      }
    });
    
    // Mock get_freelancers edge function which might be called on dashboard
    await page.route('**/functions/v1/get_freelancers', async route => {
      await route.fulfill({ status: 200, json: { users: [] } });
    });

    // 4. Navigate directly to employer jobs page
    await page.goto('/employer/jobs');
    
    // 5. Verify page loaded correctly
    await expect(page.locator('h1', { hasText: 'Posted Jobs' })).toBeVisible();

    // 6. Click "Post Job" button
    const postJobBtn = page.getByRole('button', { name: /Post New Job|Post Job/i }).first();
    await expect(postJobBtn).toBeVisible();
    await postJobBtn.click();

    // 7. Verify modal opens
    const dialog = page.locator('[role="dialog"]');
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText(/Post New Job/i)).toBeVisible();

    // 8. Fill the job form
    await page.fill('input[placeholder="e.g. Senior Software Engineer"]', 'Senior React Developer');
    await page.fill('input[placeholder="City, Country or Remote"]', 'Remote');
    
    await page.fill('input[placeholder="60000"]', '120000');
    await page.fill('input[placeholder="120000"]', '160000');
    
    await page.fill('textarea[placeholder*="Describe the role"]', 'We are looking for an expert React developer to join our fast-paced startup. Experience with Next.js, Tailwind, and Supabase is required.');
    await page.fill('textarea[placeholder*="List required skills"]', '- 5+ years React\n- TypeScript expertise\n- UI/UX sensibilities');

    // 9. Submit the form
    await page.getByRole('button', { name: 'Post Job', exact: true }).click();

    // 10. Verify success
    // Wait for modal to close
    await expect(dialog).toBeHidden({ timeout: 5000 });
    
    // Verify the new job is visible in the list (since we mocked the POST and updated the array)
    await expect(page.getByText('Senior React Developer').first()).toBeVisible({ timeout: 5000 });
    await expect(page.getByText('Remote').first()).toBeVisible();
  });
});
