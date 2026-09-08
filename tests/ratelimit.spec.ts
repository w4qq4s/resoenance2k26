import { test, expect } from '@playwright/test';

test('Verify rate limit UI error', async ({ page }) => {
  const testIp = `192.168.10.${Math.floor(Math.random() * 255)}`;

  await page.route('**/*', (route) => {
    const headers = route.request().headers();
    headers['x-forwarded-for'] = testIp;
    route.continue({ headers });
  });

  for (let i = 0; i < 11; i++) {
    await page.goto('/register');
    await page.waitForTimeout(500); 
    
    const runId = Date.now();
    await page.fill('input[name="teamName"]', `TestTeam_${runId}`);
    await page.fill('input[name="participants.0.name"]', 'John Doe');
    await page.fill('input[name="participants.0.email"]', `john${runId}@test.com`);
    await page.fill('input[name="participants.0.phone"]', `1234567890`);
    await page.fill('input[name="participants.0.collegeId"]', 'College');
    await page.fill('input[name="participants.0.course"]', 'CS');
    await page.fill('input[name="participants.0.year"]', '1');

    await page.fill('input[name="participants.1.name"]', 'Jane Doe');
    await page.fill('input[name="participants.1.email"]', `jane${runId}@test.com`);
    await page.fill('input[name="participants.1.phone"]', `0987654321`);
    await page.fill('input[name="participants.1.collegeId"]', 'College');
    await page.fill('input[name="participants.1.course"]', 'EC');
    await page.fill('input[name="participants.1.year"]', '2');

    await page.click('button[type="submit"]');

    if (i === 10) {
      await expect(page.locator('text=You are being rate limited, please try sometime later.')).toBeVisible({ timeout: 10000 });
      const screenshotPath = 'test-results/rate-limit-ui.png';
      await page.screenshot({ path: screenshotPath, fullPage: true });
      console.log(`Screenshot saved to ${screenshotPath}`);
    } else {
      await page.waitForSelector('text=Registration Successful', { timeout: 10000 });
    }
  }
});
