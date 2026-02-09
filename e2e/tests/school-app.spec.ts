import { test, expect } from '@playwright/test';

test.describe('Teacher Grade Creation Flow', () => {
  test('teacher can login and create a grade', async ({ page }) => {
    // Navigate to login page
    await page.goto('/login');

    // Verify we're on the login page
    await expect(page.getByRole('heading', { name: /school management/i })).toBeVisible();

    // Login as teacher
    await page.getByLabel(/email/i).fill('teacher@school.local');
    await page.getByLabel(/password/i).fill('teacher123');
    await page.getByRole('button', { name: /login/i }).click();

    // Wait for redirect to dashboard
    await expect(page).toHaveURL(/dashboard/);
    await expect(page.getByText(/welcome/i)).toBeVisible();

    // Navigate to grade entry
    await page.getByRole('link', { name: /grade entry/i }).click();
    await expect(page).toHaveURL(/grades\/entry/);

    // Wait for form to load
    await expect(page.getByLabel(/student/i)).toBeVisible();

    // Fill out grade form - use index selection instead of label regex
    await page.getByLabel(/student/i).selectOption({ index: 1 }); // First student
    await page.getByLabel(/subject/i).selectOption({ index: 1 }); // First subject
    await page.getByLabel(/grade/i).fill('17.5');
    await page.getByLabel(/type/i).selectOption('EXAMEN');
    await page.getByLabel(/comment/i).fill('E2E Test Grade');

    // Submit the form
    await page.getByRole('button', { name: /save grade/i }).click();

    // Verify success message
    await expect(page.getByText(/grade created successfully/i)).toBeVisible();
  });
});

test.describe('Student Grade Viewing Flow', () => {
  test('student can login and view grades', async ({ page }) => {
    // Navigate to login page
    await page.goto('/login');

    // Login as student
    await page.getByLabel(/email/i).fill('student@school.local');
    await page.getByLabel(/password/i).fill('student123');
    await page.getByRole('button', { name: /login/i }).click();

    // Wait for redirect to dashboard
    await expect(page).toHaveURL(/dashboard/);

    // Navigate to grades page using nav link (more specific)
    await page.locator('nav').getByRole('link', { name: /grades/i }).click();
    await expect(page).toHaveURL(/grades/);

    // Verify grades page content
    await expect(page.getByRole('heading', { name: /my grades/i })).toBeVisible();
  });
});

test.describe('Schedule Viewing', () => {
  test('student can view their schedule', async ({ page }) => {
    // Login as student
    await page.goto('/login');
    await page.getByLabel(/email/i).fill('student@school.local');
    await page.getByLabel(/password/i).fill('student123');
    await page.getByRole('button', { name: /login/i }).click();

    // Wait for dashboard
    await expect(page).toHaveURL(/dashboard/);

    // Navigate to schedule using nav link (more specific)
    await page.locator('nav').getByRole('link', { name: 'Schedule' }).click();
    await expect(page).toHaveURL(/schedule/);

    // Verify schedule page loads
    await expect(page.getByRole('heading', { name: /schedule/i })).toBeVisible();
  });

  test('teacher can view their schedule', async ({ page }) => {
    // Login as teacher
    await page.goto('/login');
    await page.getByLabel(/email/i).fill('teacher@school.local');
    await page.getByLabel(/password/i).fill('teacher123');
    await page.getByRole('button', { name: /login/i }).click();

    // Wait for dashboard
    await expect(page).toHaveURL(/dashboard/);

    // Navigate to schedule using nav link (more specific)
    await page.locator('nav').getByRole('link', { name: 'Schedule' }).click();
    await expect(page).toHaveURL(/schedule/);

    // Verify schedule shows teacher's sessions
    await expect(page.getByRole('heading', { name: /schedule/i })).toBeVisible();
  });
});

test.describe('Authentication', () => {
  test('should redirect to login when not authenticated', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page).toHaveURL(/login/);
  });

  test('should show error on invalid credentials', async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel(/email/i).fill('invalid@school.local');
    await page.getByLabel(/password/i).fill('wrongpassword');
    await page.getByRole('button', { name: /login/i }).click();

    await expect(page.getByRole('alert')).toBeVisible();
  });

  test('user can logout', async ({ page }) => {
    // Login first
    await page.goto('/login');
    await page.getByLabel(/email/i).fill('admin@school.local');
    await page.getByLabel(/password/i).fill('admin123');
    await page.getByRole('button', { name: /login/i }).click();

    await expect(page).toHaveURL(/dashboard/);

    // Logout
    await page.getByRole('button', { name: /logout/i }).click();

    // Verify redirected to login
    await expect(page).toHaveURL(/login/);
  });
});
