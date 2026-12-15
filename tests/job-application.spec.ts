import { test, expect } from '@playwright/test';

// We can mock the Supabase API to avoid side effects on the real database
// This simulates a full "Apply for Job" flow seamlessly

test.describe('Job Application Process', () => {
  test('Complete flow: View Job -> Login -> Apply', async ({ page }) => {
    // 1. Intercept Supabase Auth and Database calls to mock responses
    await page.route('**/auth/v1/token?grant_type=password', async route => {
      const json = {
        access_token: 'fake-jwt-token',
        token_type: 'bearer',
        expires_in: 3600,
        refresh_token: 'fake-refresh-token',
        user: {
          id: 'test-user-id',
          aud: 'authenticated',
          role: 'authenticated',
          email: 'test@example.com',
          user_metadata: { role: 'job_seeker' },
        },
      };
      await route.fulfill({ status: 200, json });
    });

    await page.route('**/rest/v1/profiles*', async route => {
      const json = [{
        id: 'test-user-id',
        role: 'job_seeker',
        full_name: 'Test Applicant',
      }];
      await route.fulfill({ status: 200, json });
    });

    // Mock jobs so we have a consistent job to click
    await page.route('**/rest/v1/jobs*', async route => {
      if (route.request().method() === 'GET') {
        const json = [{
          id: 'mock-job-id',
          employer_id: 'mock-employer-id',
          title: 'Senior E2E Tester',
          location: 'Remote',
          type: 'Full-time',
          salary_min: 100000,
          salary_max: 150000,
          currency: 'USD',
          status: 'open',
          created_at: new Date().toISOString(),
          slug: 'senior-e2e-tester',
          profiles: { company_name: 'QA Corp', avatar_url: null, website: 'qacorp.com' },
          skills: ['Playwright', 'TypeScript']
        }];
        await route.fulfill({ status: 200, json });
      } else {
        await route.continue();
      }
    });

    // Mock resumes
    await page.route('**/rest/v1/resumes*', async route => {
      const json = [{ id: 'resume-1', title: 'My Awesome Resume', file_url: 'resume.pdf' }];
      await route.fulfill({ status: 200, json });
    });

    // Mock applications POST
    await page.route('**/rest/v1/applications*', async route => {
      if (route.request().method() === 'POST') {
        await route.fulfill({ status: 201, json: [{ id: 'app-1' }] });
      } else if (route.request().method() === 'GET') {
         await route.fulfill({ status: 200, json: [] }); // return empty applications list initially
      } else {
        await route.continue();
      }
    });

    // 2. Start the flow: Go to jobs page
    await page.goto('/jobs');
    
    // 3. Find the mocked job and click it
    const jobCard = page.locator('text=Senior E2E Tester').first();
    await expect(jobCard).toBeVisible();
    await jobCard.click();
    
    // Wait for URL to change to the job detail page
    await page.waitForURL('**/jobs/mock-job-id*');
    
    // 4. Click "Apply with Cover Letter"
    const applyButton = page.getByRole('button', { name: /Apply with Cover Letter/i });
    await expect(applyButton).toBeVisible();
    await applyButton.click();
    
    // 5. User is not logged in, so they should be redirected to /login
    await page.waitForURL('**/login');
    
    // 6. Fill login form and submit
    await page.fill('input[type="email"]', 'test@example.com');
    await page.fill('input[type="password"]', 'password123');
    await page.getByRole('button', { name: /Sign In/i }).click();
    
    // 7. Assuming post-login redirect takes them back to the jobs page or home, 
    // let's navigate back to the job manually if the app doesn't auto-redirect
    await page.goto('/jobs/mock-job-id');

    // 8. Click "Apply with Cover Letter" again, now authenticated
    await page.getByRole('button', { name: /Apply with Cover Letter/i }).click();
    
    // 9. The Application dialog should appear
    const dialog = page.locator('[role="dialog"]');
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText(/Resume attached/i)).toBeVisible();
    
    // 10. Fill the cover letter
    await page.fill('textarea', 'This is my cover letter for the E2E test position. I love testing!');
    
    // 11. Submit the application
    await page.getByRole('button', { name: /Submit Application/i }).click();
    
    // 12. Verify success
    // Wait for the toast or button text change
    await expect(page.getByText(/Application submitted/i).first()).toBeVisible({ timeout: 5000 });
  });
});
