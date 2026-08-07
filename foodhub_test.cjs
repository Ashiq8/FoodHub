const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  
  const tests = [
    { name: 'Home', url: 'https://preview-ae9f9daa-6884-423b-903e-b800d484ac27.doable.dev/' },
    { name: 'Restaurant Listing', url: 'https://preview-ae9f9daa-6884-423b-903e-b800d484ac27.doable.dev/#/restaurants' },
    { name: 'Restaurant Details', url: 'https://preview-ae9f9daa-6884-423b-903e-b800d484ac27.doable.dev/#/restaurant/1' },
    { name: 'Favorites', url: 'https://preview-ae9f9daa-6884-423b-903e-b800d484ac27.doable.dev/#/favorites' },
    { name: 'Reservation', url: 'https://preview-ae9f9daa-6884-423b-903e-b800d484ac27.doable.dev/#/reservation/1' },
  ];
  
  let allPassed = true;
  
  for (const test of tests) {
    const errors = [];
    const pageHandler = msg => { if (msg.type() === 'error') errors.push(msg.text()); };
    const errHandler = err => errors.push(err.message);
    page.on('console', pageHandler);
    page.on('pageerror', errHandler);
    
    try {
      await page.goto(test.url, { waitUntil: 'domcontentloaded', timeout: 20000 });
      await page.waitForTimeout(3000);
      const text = await page.textContent('body');
      const hasContent = text && text.length > 100 && !text.includes('loading') && !text.includes('Connecting');
      console.log('\n=== ' + test.name + ' ===');
      console.log('URL:', test.url);
      console.log('Page loaded:', text.length > 0 ? 'YES' : 'NO');
      console.log('Has real content:', hasContent ? 'YES' : 'NO');
      console.log('Content preview:', text.substring(0, 200).replace(/\s+/g, ' ').trim());
      console.log('Console errors:', errors.length === 0 ? 'None' : errors.join('; '));
      if (errors.length > 0) allPassed = false;
    } catch (e) {
      console.log('\n=== ' + test.name + ' ===');
      console.log('ERROR:', e.message);
      allPassed = false;
    }
    
    page.off('console', pageHandler);
    page.off('pageerror', errHandler);
  }
  
  console.log('\n\n=== FINAL RESULT ===');
  console.log(allPassed ? 'PASS' : 'FAIL');
  
  await browser.close();
})();
