import { test, expect } from '@playwright/test';

test('Inquiry Form Direct Submission Flow Without OTP', async ({ page }) => {
  await page.goto('http://localhost:3000/inquiry/');

  await page.getByPlaceholder('e.g. Rahul Sharma').first().fill('Mohit Jain Test User');
  await page.getByPlaceholder('10-digit mobile number').first().fill('9876543210');
  await page.getByPlaceholder('rahul@example.com').first().fill('mohit.test@gmail.com');

  const submitButton = page.locator('button[type="submit"]:has-text("Get Free Profile Evaluation & Callback")').first();
  await submitButton.click();

  await expect(page.locator('text=Thank You,').first()).toBeVisible({ timeout: 15000 });
  await expect(page.locator('text=Request Verified & Priority Assigned').first()).toBeVisible();
  await expect(page.locator('text=Chat Instantly on WhatsApp').first()).toBeVisible();
});
