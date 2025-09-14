import { test, expect } from '@playwright/test';

test.describe('Landing Page', () => {
  test('should display the landing page correctly', async ({ page }) => {
    await page.goto('/en');
    
    // Check if the main heading is visible
    await expect(page.getByRole('heading', { name: /AI-Powered Student Support/i })).toBeVisible();
    
    // Check if the Sahayak logo is visible
    await expect(page.getByText('Sahayak')).toBeVisible();
    
    // Check if the sign in button is visible
    await expect(page.getByRole('link', { name: /sign in/i })).toBeVisible();
    
    // Check if the get started button is visible
    await expect(page.getByRole('link', { name: /get started/i })).toBeVisible();
  });

  test('should navigate to sign in page', async ({ page }) => {
    await page.goto('/en');
    
    // Click on sign in button
    await page.getByRole('link', { name: /sign in/i }).click();
    
    // Check if we're on the sign in page
    await expect(page).toHaveURL(/.*\/auth\/sign-in/);
    await expect(page.getByRole('heading', { name: /sign in/i })).toBeVisible();
  });

  test('should navigate to sign up page', async ({ page }) => {
    await page.goto('/en');
    
    // Click on get started button
    await page.getByRole('link', { name: /get started/i }).click();
    
    // Check if we're on the sign up page
    await expect(page).toHaveURL(/.*\/auth\/sign-up/);
    await expect(page.getByRole('heading', { name: /create account/i })).toBeVisible();
  });
});
