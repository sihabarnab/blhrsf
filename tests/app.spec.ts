import { test, expect } from '@playwright/test';

test.describe('BLHRSF Web Application Comprehensive Playwright Tests', () => {

  test('1. Page load, brand header, and official logo verification', async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on('console', msg => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });

    await page.goto('/');

    // Check title contains BLHRSF
    await expect(page).toHaveTitle(/BLHRSF/);

    // Verify main brand name is visible
    const brandElement = page.getByText('বাংলাদেশ লিগ্যাল এইড অ্যান্ড হিউম্যান রাইটস সার্ভিসেস ফাউন্ডেশন').first();
    await expect(brandElement).toBeVisible();

    // Verify official SVG logo is rendered
    const logo = page.locator('svg[aria-label*="Bangladesh Legal & Human Rights Services Foundation Official Logo"]').first();
    await expect(logo).toBeVisible();

    // Check emergency hotline numbers in top bar
    await expect(page.getByText('+৮৮০১৬৭৬৬৭৭৩৮৯').first()).toBeVisible();

    // Check no unhandled React runtime errors occurred
    const reactErrors = consoleErrors.filter(err => 
      err.includes('Rules of Hooks') || 
      err.includes('Rendered more hooks') ||
      err.includes('Uncaught')
    );
    expect(reactErrors).toEqual([]);
  });

  test('2. Language toggle functionality (BN <-> EN)', async ({ page }) => {
    await page.goto('/');

    // Switch to English using header-lang-en
    await page.locator('#header-lang-en').click();

    // Verify English text appears
    await expect(page.getByText('Bangladesh Legal & Human Rights Services Foundation').first()).toBeVisible();

    // Switch back to Bengali
    await page.locator('#header-lang-bn').click();
    await expect(page.getByText('বাংলাদেশ লিগ্যাল এইড অ্যান্ড হিউম্যান রাইটস সার্ভিসেস ফাউন্ডেশন').first()).toBeVisible();
  });

  test('3. Search modal interactions and multifaceted search', async ({ page }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', err => pageErrors.push(err.message));

    await page.goto('/');

    // Click search trigger in header
    await page.locator('#header-search-btn').click();

    // Search input should be visible
    const searchInput = page.locator('input[placeholder*="অনুসন্ধান"], input[type="search"]').first();
    await expect(searchInput).toBeVisible();

    // Type query "ঢাকা"
    await searchInput.fill('ঢাকা');

    // Wait a brief moment for results
    await page.waitForTimeout(600);

    // Press Escape to close modal
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);

    expect(pageErrors).toHaveLength(0);
  });

  test('4. Legal Aid Application modal opens and closes without hook errors', async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on('console', msg => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    await page.goto('/');

    // Click Apply for Legal Aid in header
    await page.locator('#header-legal-aid-btn').click();

    // Verify Legal Aid modal is open
    const modalHeading = page.getByText(/আইনি সহায়তা ও মানবাধিকার লঙ্ঘন রিপোর্ট ফর্ম|Legal Aid & Human Rights Violation Intake Form/i).first();
    await expect(modalHeading).toBeVisible();

    // Close using Escape key
    await page.keyboard.press('Escape');
    await page.waitForTimeout(400);

    // Verify no Rules of Hooks errors in console
    const hookErrors = consoleErrors.filter(e => e.includes('Hooks') || e.includes('Rendered more hooks'));
    expect(hookErrors).toEqual([]);
  });

  test('5. Case Tracker modal lookup', async ({ page }) => {
    await page.goto('/');

    // Click Case Tracker trigger
    await page.locator('#header-track-case-btn').click();

    // Tracker modal appears
    const trackerTitle = page.getByText(/অনলাইন কেস ট্র্যাকিং সিস্টেম|Online Case Tracking Portal/i).first();
    await expect(trackerTitle).toBeVisible();

    // Search button inside tracker
    const searchBtn = page.locator('button:has-text("কেস খুঁজুন"), button:has-text("Search Case")').first();
    await searchBtn.click();

    // Case info card should appear for the default ID
    await expect(page.getByText('BLHRSF-2026-DH-8491').first()).toBeVisible();

    // Close tracker
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
  });

  test('6. Executive Committee and Branch Directory modals', async ({ page }) => {
    await page.goto('/');

    // Open Committee modal via nav
    const committeeBtn = page.locator('nav button:has-text("কার্যকরী কমিটি"), nav button:has-text("Executive Committee")').first();
    await committeeBtn.click();

    // Committee modal header visible
    await expect(page.getByText(/পূর্ণাঙ্গ কার্যকরী কমিটি|Central Executive Committee/i).first()).toBeVisible();

    // Close committee modal
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);

    // Open Branch Directory via nav
    const branchBtn = page.locator('nav button:has-text("জেলা শাখা ও আইনজীবী"), nav button:has-text("Districts & Advocates")').first();
    await branchBtn.click();

    // Branch directory modal appears
    await expect(page.getByText(/বিভাগীয় ও জেলা শাখা নেটওয়ার্ক|Divisional & District Network/i).first()).toBeVisible();
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
  });

  test('7. Donate modal opens and closes', async ({ page }) => {
    await page.goto('/');

    await page.locator('#header-quick-donate-btn').click();

    await expect(page.getByText(/মানবাধিকার ও বিনামূল্যে আইনি সহায়তায় অনুদান|Support Human Rights & Legal Aid Defense/i).first()).toBeVisible();
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
  });

  test('8. Individual Member QR Code and Digital ID deep linking verification', async ({ page }) => {
    // 1. Visit with QR deep link for Chairman (cm-1)
    await page.goto('/?member=cm-1');

    // Verification modal should automatically be visible on load
    await expect(page.locator('#member-verification-modal')).toBeVisible();
    await expect(page.getByText(/সদস্য পরিচয়পত্র ও কিউআর কোড ভেরিফিকেশন|Member ID & QR Code Verification Portal/i).first()).toBeVisible();
    
    // Member Name, ID and Designation should be accurately rendered
    await expect(page.getByText('অ্যাড. ইব্রাহীম খলিল মজুমদার').first()).toBeVisible();
    await expect(page.getByText(/BLHRSF-CEC-001/i).first()).toBeVisible();
    await expect(page.getByText('চেয়ারম্যান', { exact: false }).first()).toBeVisible();

    // QR Code SVG/Image element should be rendered
    const qrImg = page.locator('img[alt*="QR Code"]').first();
    await expect(qrImg).toBeVisible();

    // Close the verification modal
    await page.locator('#close-member-verification-btn').click();
    await page.waitForTimeout(300);

    // 2. Test deep link for Secretary General (cm-4)
    await page.goto('/?member=cm-4');
    await expect(page.locator('#member-verification-modal')).toBeVisible();
    await expect(page.getByText('অ্যাড. মোঃ শাহারীফ হোসেন').first()).toBeVisible();
    await expect(page.getByText(/BLHRSF-CEC-004/i).first()).toBeVisible();
    await expect(page.getByText('মহাসচিব', { exact: false }).first()).toBeVisible();

    // Close modal using close button
    await page.locator('#close-member-verification-btn').click();
    await expect(page.locator('#member-verification-modal')).toBeHidden();

    // 3. Test header "Member QR" button opens the portal
    await page.locator('#header-member-verify-btn').click();
    await expect(page.locator('#member-verification-modal')).toBeVisible();
  });

});
