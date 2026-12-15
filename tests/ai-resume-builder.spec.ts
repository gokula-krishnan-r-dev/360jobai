import { test, expect } from '@playwright/test';

test.describe('AI Resume Builder Flow', () => {
  test('Complete flow: Navigate to Builder -> Fill Details -> Use AI Enhance -> Save', async ({ page }) => {
    // 1. Mock authentication as a Job Seeker
    await page.addInitScript(() => {
      const mockSession = {
        access_token: 'fake-jwt-token',
        token_type: 'bearer',
        expires_in: 3600,
        expires_at: Math.floor(Date.now() / 1000) + 3600,
        refresh_token: 'fake-refresh-token',
        user: {
          id: 'seeker-user-id',
          aud: 'authenticated',
          role: 'authenticated',
          email: 'seeker@test.com',
          user_metadata: { role: 'job_seeker' },
        },
      };
      window.localStorage.setItem('sb-cgllthcndpakmetixgyq-auth-token', JSON.stringify(mockSession));
    });

    // 2. Mock profiles API for the seeker
    await page.route('**/rest/v1/profiles*', async route => {
      if (route.request().method() === 'GET') {
        await route.fulfill({
          status: 200,
          json: [{
            id: 'seeker-user-id',
            role: 'job_seeker',
            full_name: 'John Doe',
            verified: true
          }]
        });
      } else {
        await route.continue();
      }
    });

    // 3. Mock resumes API (fetch existing, and POST/PATCH)
    let resumeId = '';
    await page.route('**/rest/v1/resumes*', async route => {
      if (route.request().method() === 'GET') {
        // Return no existing resume initially
        await route.fulfill({ status: 200, json: [] });
      } else if (route.request().method() === 'POST' || route.request().method() === 'PATCH') {
        // Mock successful save
        resumeId = 'new-resume-123';
        const body = route.request().postDataJSON();
        await route.fulfill({ status: 201, json: [{ id: resumeId, ...body }] });
      } else {
        await route.continue();
      }
    });

    // 4. Mock AI Edge Function for 'ai_resume'
    await page.route('**/functions/v1/ai_resume', async route => {
      await route.fulfill({
        status: 200,
        json: {
          result: "Highly motivated Software Engineer with 5+ years of experience in building scalable web applications. Proven track record in improving system performance and leading agile teams."
        }
      });
    });

    // 5. Navigate directly to the Resume Builder page
    await page.goto('/resume');
    
    // 6. Verify page loaded correctly
    await expect(page.locator('h1', { hasText: 'Resume Builder' })).toBeVisible();

    // 7. Fill the basic resume information
    await page.fill('input[placeholder="e.g. Senior Software Engineer Resume"]', 'Full Stack Developer Resume');
    
    // 8. Test AI Enhance feature for the summary
    const summaryTextarea = page.locator('textarea[placeholder*="A brief summary"]');
    await summaryTextarea.fill('software engineer 5 years experience');
    
    // Click AI Enhance button associated with the summary
    const aiEnhanceBtn = page.getByRole('button', { name: /AI Enhance/i }).first();
    await expect(aiEnhanceBtn).toBeVisible();
    await aiEnhanceBtn.click();
    
    // Wait for the text to be replaced by the mocked AI response
    await expect(summaryTextarea).toHaveValue(/Highly motivated Software Engineer/);

    // 9. Add a Skill
    const skillInput = page.locator('input[placeholder="Add a skill and press Enter"]');
    await skillInput.fill('React');
    await skillInput.press('Enter');
    
    // Verify the skill badge appears
    await expect(page.locator('text=React').first()).toBeVisible();

    // 10. Add Work Experience
    const addExperienceBtn = page.getByRole('button', { name: /Add Experience/i }).first();
    if (await addExperienceBtn.isVisible()) {
        await addExperienceBtn.click();
    }
    
    // Fill first work experience fields
    await page.fill('input[placeholder="Software Engineer"]', 'Frontend Developer');
    await page.fill('input[placeholder="Company Name"]', 'Tech Corp');
    await page.fill('textarea[placeholder*="Describe your responsibilities"]', 'Developed user interfaces with React and Tailwind CSS.');

    // 11. Save the Resume
    await page.getByRole('button', { name: /Save Resume/i }).click();

    // 12. Verify success
    // Wait for the success toast or state change
    const toast = page.locator('[data-sonner-toast]');
    await expect(toast).toBeVisible({ timeout: 5000 });
    await expect(toast).toContainText(/saved/i);
  });
});
