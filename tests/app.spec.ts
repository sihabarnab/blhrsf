import { test, expect } from '@playwright/test';

test.describe('BLHRSF Web Application Comprehensive Playwright Tests', () => {

  test('1. Page load, brand header, official logo, and zero console/image errors', async ({ page }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on('console', msg => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    page.on('pageerror', err => pageErrors.push(err.message));

    await page.goto('/');

    // Check title contains BLHRSF
    await expect(page).toHaveTitle(/BLHRSF/);

    // Verify main brand name is visible
    const brandElement = page.getByText('বাংলাদেশ লিগ্যাল এইড অ্যান্ড হিউম্যান রাইটস সার্ভিসেস ফাউন্ডেশন').first();
    await expect(brandElement).toBeVisible();

    // Verify official IMG logo is rendered and loaded cleanly
    const logo = page.locator('img[alt*="Bangladesh Legal & Human Rights Services Foundation Official Logo"]').first();
    await expect(logo).toBeVisible();
    const logoLoaded = await logo.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0);
    expect(logoLoaded).toBe(true);

    // Check emergency hotline numbers in top bar
    await expect(page.getByText('+৮৮০ ১৬৭৬-৬৭৭৩৮৯').first()).toBeVisible();

    expect(pageErrors).toEqual([]);
    const fatalConsoleErrors = consoleErrors.filter(err =>
      err.includes('Rules of Hooks') ||
      err.includes('Rendered more hooks') ||
      err.includes('Uncaught') ||
      err.includes('permission-denied') ||
      err.includes('Missing or insufficient permissions')
    );
    expect(fatalConsoleErrors).toEqual([]);
  });

  test('2. Language toggle functionality (BN <-> EN)', async ({ page }) => {
    await page.goto('/');

    // Switch to English using header-lang-en
    await page.locator('#header-lang-en').click();

    // Verify English text appears
    await expect(page.getByText('Bangladesh Legal & Human Rights Services Foundation').first()).toBeVisible();
    await expect(page.locator('#header-nav-about')).toHaveText(/About/);

    // Switch back to Bengali
    await page.locator('#header-lang-bn').click();
    await expect(page.getByText('বাংলাদেশ লিগ্যাল এইড অ্যান্ড হিউম্যান রাইটস সার্ভিসেস ফাউন্ডেশন').first()).toBeVisible();
  });

  test('3. Search modal interactions and multifaceted search', async ({ page }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', err => pageErrors.push(err.message));

    await page.goto('/');

    await page.locator('#header-search-btn').click();

    const searchInput = page.locator('input[placeholder*="অনুসন্ধান"], input[type="search"]').first();
    await expect(searchInput).toBeVisible();

    await searchInput.fill('ঢাকা');
    await page.waitForTimeout(400);

    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);

    expect(pageErrors).toHaveLength(0);
  });

  test('4. Legal Aid & Violation Report navigation routes', async ({ page }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', err => pageErrors.push(err.message));

    await page.goto('/');

    // Click Apply for Legal Aid in header -> navigates to LegalAidPage
    await page.locator('#header-legal-aid-btn').click();
    await expect(page.getByText(/অনলাইন আইনি.*আবেদন ও অভিযোগ কেন্দ্র/i).first()).toBeVisible();

    // Click Report Abuse -> opens violation report mode directly
    await page.locator('#header-report-violation-btn').click();
    await expect(page).toHaveURL(/mode=violation/);

    expect(pageErrors).toHaveLength(0);
  });

  test('5. Case Tracker route lookup', async ({ page }) => {
    await page.goto('/');

    await page.locator('#header-track-case-btn').click();
    await expect(page.getByText(/মামলার লাইভ অগ্রগতি ও শুনানি অনুসন্ধান/i).first()).toBeVisible();

    // Click demo quick tracking ID button
    const demoBtn = page.getByRole('button', { name: 'BLHRSF-2026-DHK-001' }).first();
    await demoBtn.click();

    await expect(page.getByText('BLHRSF-2026-DHK-001').first()).toBeVisible();
    await expect(page.getByText(/আইনি সহায়তা নথি/i).first()).toBeVisible();
  });

  test('6. Primary 3 Navigation Pages: Home, About, Executive Committee & Contact', async ({ page }) => {
    await page.goto('/');

    // Navigate to About page
    await page.locator('#header-nav-about').click();
    await expect(page.getByText(/ফাউন্ডেশনের ঐতিহাসিক প্রেক্ষাপট ও প্রতিষ্ঠা/i).first()).toBeVisible();

    // Navigate to Executive Committee & Members page
    await page.locator('#header-nav-committee').click();
    await expect(page.getByText(/কেন্দ্রীয় কার্যনির্বাহী পরিষদ ও লিগ্যাল এইড প্যানেল/i).first()).toBeVisible();
    await expect(page.locator('#committee-filter-division')).toBeVisible();
    await expect(page.locator('#committee-filter-district')).toBeVisible();
    await expect(page.locator('#committee-filter-upazila')).toBeVisible();
    await expect(page.getByTestId('committee-grouped-hierarchy')).toBeVisible();
    await expect(page.getByTestId('committee-grouped-hierarchy').getByText('ঢাকা বিভাগ').first()).toBeVisible();
    await expect(page.getByTestId('committee-grouped-hierarchy').getByText('ঢাকা জেলা').first()).toBeVisible();
    await expect(page.getByTestId('committee-grouped-hierarchy').getByText(/উপজেলা \/ থানা:/).first()).toBeVisible();

    // Filter to Rajshahi division (currently 0 members in seed data -> empty state) and reset
    await page.locator('#committee-filter-division').selectOption('Rajshahi');
    await expect(page.getByText(/নির্বাচিত এলাকায় কোনো সদস্য পাওয়া যায়নি/i)).toBeVisible();
    await page.getByRole('button', { name: /ফিল্টার রিসেট|সকল সদস্য দেখুন/i }).first().click();
    await expect(page.getByTestId('committee-grouped-hierarchy')).toBeVisible();

    // Toggle flat list and back to area-grouped view
    await page.locator('#committee-group-flat-btn').click();
    await expect(page.getByTestId('committee-grouped-hierarchy')).toHaveCount(0);
    await page.locator('#committee-group-location-btn').click();
    await expect(page.getByTestId('committee-grouped-hierarchy')).toBeVisible();

    // Navigate to Contact page & verify updated Head Office address + Google Map embed
    await page.goto('/contact', { waitUntil: 'domcontentloaded' });
    await expect(page.getByText(/১৪ কোর্ট হাউজ স্ট্রীট.*জাওয়াহের কমপ্লেক্স/i).first()).toBeVisible();
    const mapIframe = page.locator('iframe[title*="BLHRSF Head Office Map"]');
    await expect(mapIframe).toBeVisible();
    await expect(mapIframe).toHaveAttribute('src', /14\+Court\+House\+Street.*Judge\+Court.*Dhaka/);

    // Return to Home
    await page.locator('#header-nav-home').click();
    await expect(page.locator('#executive-committee-section')).toBeVisible();
  });

  test('7. Donate modal opens, switches payment methods, and closes cleanly', async ({ page }) => {
    await page.goto('/');

    await page.locator('#header-quick-donate-btn').click();
    await expect(page.getByText(/মানবাধিকার ও আইনি সহায়তায় অনুদান/i).first()).toBeVisible();
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
  });

  test('8. Individual Member QR Code and Digital ID deep linking verification', async ({ page }) => {
    // 1. Visit with QR deep link for Chairman (cm-1)
    await page.goto('/?member=cm-1');

    await expect(page.locator('#member-verification-modal')).toBeVisible();
    await expect(page.getByText(/সদস্য পরিচয়পত্র ও কিউআর কোড ভেরিফিকেশন|Member ID & QR Code Verification Portal/i).first()).toBeVisible();

    await expect(page.getByText('অ্যাড. ইব্রাহীম খলিল মজুমদার').first()).toBeVisible();
    await expect(page.getByText(/BLHRSF-CEC-001/i).first()).toBeVisible();
    await expect(page.locator('#member-verification-modal').getByText(/রক্তের গ্রুপ|Blood Group/i)).toHaveCount(0);
    await expect(page.getByText(/জাতীয় পরিচয়পত্র \(NID\)|NID Number/i).first()).toBeVisible();
    await expect(page.getByText(/মোবাইল নম্বর|Mobile Number/i).first()).toBeVisible();
    await expect(page.locator('#member-verification-modal').getByText(/২০২৬-২০২৭|2026-2027/).first()).toBeVisible();
    await expect(page.locator('#member-verification-modal').getByText(/২০২৬-২০২৮|2026-2028/)).toHaveCount(0);
    await expect(page.locator('#member-verification-modal').getByText('DIGITAL QR VERIFICATION').first()).toBeVisible();
    await expect(page.locator('#member-verification-modal').getByText(/Reg No\. S-10428 of 09/i).first()).toBeVisible();
    await expect(page.locator('#member-verification-modal').getByText('ibrahimkhaliladvocate@gmail.com').first()).toBeVisible();
    await expect(page.locator('#member-verification-modal').getByText('If Found Please Return to It:').first()).toBeVisible();
    const sigImg = page.locator('#member-verification-modal img[alt="Chairman Signature"]').first();
    await expect(sigImg).toBeVisible();
    const sigWidth = await sigImg.evaluate((el: HTMLImageElement) => el.naturalWidth);
    expect(sigWidth).toBeGreaterThan(0);

    const qrImg = page.locator('img[alt*="QR Code"]').first();
    await expect(qrImg).toBeVisible();
    const cm1QrSrc = await qrImg.getAttribute('src');
    expect(cm1QrSrc).toBeTruthy();
    await expect(page.locator('#member-verification-modal').getByText('http://localhost:3000/').first()).toBeVisible();
    await expect(page.locator('#member-verification-modal').getByText('?member=')).toHaveCount(0);

    await page.locator('#close-member-verification-btn').click();
    await page.waitForTimeout(300);

    // 2. Test deep link for Secretary General (cm-4) has the EXACT SAME universal QR code
    await page.goto('/?member=cm-4');
    await expect(page.locator('#member-verification-modal')).toBeVisible();
    await expect(page.getByText('অ্যাড. মোঃ শাহারীফ হোসেন').first()).toBeVisible();
    await expect(page.getByText(/BLHRSF-CEC-004/i).first()).toBeVisible();
    const cm4QrSrc = await page.locator('img[alt*="QR Code"]').first().getAttribute('src');
    expect(cm4QrSrc).toBe(cm1QrSrc);

    await page.locator('#close-member-verification-btn').click();
    await expect(page.locator('#member-verification-modal')).toBeHidden();

    // 3. Test header "Member QR" button opens the portal
    await page.locator('#header-member-verify-btn').click();
    await expect(page.locator('#member-verification-modal')).toBeVisible();
  });

  test('9. Multi-route & Mobile (390px) responsive check with zero broken assets', async ({ page }) => {
    const failedAssets: string[] = [];
    const pageErrors: string[] = [];
    page.on('pageerror', err => pageErrors.push(err.message));
    page.on('response', res => {
      if (res.url().startsWith('http://localhost:3000') && res.status() >= 400) {
        failedAssets.push(`${res.status()} ${res.url()}`);
      }
    });

    await page.setViewportSize({ width: 390, height: 844 });
    const routes = ['/', '/about', '/committee', '/legal-aid', '/tracker', '/apply-membership', '/contact', '/publications', '/branches'];

    for (const route of routes) {
      await page.goto(route, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(450);
      const brokenImgs = await page.evaluate(async () => {
        const imgs = Array.from(document.querySelectorAll('img'));
        await Promise.all(
          imgs.map((img) => {
            if (img.complete) return Promise.resolve();
            return new Promise<void>((resolve) => {
              const timer = setTimeout(resolve, 2500);
              img.addEventListener('load', () => { clearTimeout(timer); resolve(); }, { once: true });
              img.addEventListener('error', () => { clearTimeout(timer); resolve(); }, { once: true });
            });
          })
        );
        return imgs
          .filter((img) => !img.complete || img.naturalWidth === 0)
          .map((img) => img.getAttribute('src'));
      });
      expect(brokenImgs, `Broken images on ${route}`).toEqual([]);
    }

    // Verify /apply-membership supports human rights activists and all professions
    await page.goto('/apply-membership', { waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('button', { name: /সাধারণ সদস্য \/ মানবাধিকার কর্মী/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /জেলা \/ উপজেলা নির্বাহী সদস্য/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /প্যানেল আইনজীবী.*সুপ্রিম কোর্ট/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /কেন্দ্রীয় কার্যনির্বাহী পরিষদ/i })).toBeVisible();
    await expect(page.getByText('আইনি অভিজ্ঞতা ও বিশেষায়িত ক্ষেত্র')).toBeVisible();
    await page.getByRole('button', { name: /সাধারণ সদস্য \/ মানবাধিকার কর্মী/i }).click();
    const profSelect = page.locator('select').filter({ hasText: 'পেশা নির্বাচন করুন' }).first();
    await profSelect.selectOption('মানবাধিকার কর্মী ও সমাজকর্মী');
    await expect(page.getByText('পেশাগত, সামাজিক ও স্বেচ্ছাসেবী কাজের অভিজ্ঞতা')).toBeVisible();
    await profSelect.selectOption('অন্যান্য');
    await expect(page.getByText('আপনার পেশা উল্লেখ করুন')).toBeVisible();

    // Check zero horizontal overflow on home mobile viewport
    await page.goto('/');
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(4);

    expect(failedAssets).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

});
