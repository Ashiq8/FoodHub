import { chromium } from 'playwright';

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  const logs = [];
  page.on('console', msg => {
    logs.push(`[${msg.type()}] ${msg.text()}`);
  });
  page.on('pageerror', err => {
    logs.push(`[pageerror] ${err.message}`);
  });

  // Navigate to restaurant listing on deployed preview
  console.log('Navigating to restaurant listing...');
  await page.goto('https://preview-ae9f9daa-6884-423b-903e-b800d484ac27.doable.dev/#/restaurants', { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(2000);
  
  // Click on a restaurant card
  const restaurantLinks = await page.$$('a[href*="/restaurant/"]');
  console.log('Found restaurant links:', restaurantLinks.length);
  
  if (restaurantLinks.length > 0) {
    await restaurantLinks[0].click();
    await page.waitForTimeout(3000);
    console.log('Clicked restaurant, current URL:', page.url());
    
    // Look for Add button on menu items
    const addButtons = await page.$$('button');
    let foundAdd = false;
    for (const btn of addButtons) {
      const text = await btn.textContent();
      if (text && (text.includes('ADD') || text.includes('Add'))) {
        console.log('Found Add button with text:', text);
        await btn.click();
        await page.waitForTimeout(2000);
        foundAdd = true;
        break;
      }
    }
    if (!foundAdd) {
      console.log('No Add button found');
    }
  } else {
    console.log('No restaurant links found on page');
  }

  console.log('\n=== CONSOLE LOGS ===');
  logs.forEach(log => console.log(log));
  console.log('=== END CONSOLE LOGS ===');

  await browser.close();
})();
