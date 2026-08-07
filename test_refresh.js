const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  
  const errors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') {
      errors.push(msg.text());
    }
  });
  page.on('pageerror', error => {
    errors.push('PAGE ERROR: ' + error.message);
  });
  
  // Initial load
  console.log('Navigating to app...');
  await page.goto('http://localhost:5177', { waitUntil: 'networkidle', timeout: 15000 });
  await page.waitForTimeout(2000);
  console.log('Page title:', await page.title());
  
  // Check for white screen
  const bodyText = await page.textContent('body');
  console.log('Body has content:', bodyText.length > 0);
  console.log('Errors after initial load:', JSON.stringify(errors));
  
  // Refresh 5 times
  for (let i = 1; i <= 5; i++) {
    console.log(`\n--- Refresh ${i} ---`);
    errors.length = 0;
    await page.reload({ waitUntil: 'networkidle', timeout: 15000 });
    await page.waitForTimeout(2000);
    console.log('Errors after refresh:', JSON.stringify(errors));
    const content = await page.textContent('body');
    console.log('Page has content:', content.length > 0, 'Length:', content.length);
  }
  
  await browser.close();
  console.log('\nAll errors collected:', JSON.stringify(errors, null, 2));
})();
