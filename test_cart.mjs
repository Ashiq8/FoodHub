import { chromium } from 'playwright';

async function testCartNav() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  
  // Capture console messages
  const consoleLogs = [];
  page.on('console', msg => consoleLogs.push(`[${msg.type()}] ${msg.text()}`));
  
  // Capture page errors
  const errors = [];
  page.on('pageerror', err => errors.push(err.message));
  
  try {
    // Navigate to app
    await page.goto('http://localhost:5180/', { waitUntil: 'networkidle' });
    console.log('Page loaded');
    
    // Wait for React to render
    await page.waitForTimeout(2000);
    
    // Find the cart button - it has ShoppingCart icon
    const cartButton = await page.locator('button').filter({ has: page.locator('svg') }).filter({ hasText: '' }).nth(1);
    
    // Alternative: find by the icon class or text
    const allButtons = await page.locator('button').all();
    console.log(`Found ${allButtons.length} buttons`);
    
    // Look for cart-related button
    let cartBtn = null;
    for (const btn of allButtons) {
      const html = await btn.innerHTML();
      if (html.includes('ShoppingCart') || html.includes('shopping-cart')) {
        cartBtn = btn;
        break;
      }
    }
    
    if (cartBtn) {
      console.log('✓ Cart button found');
      
      // Get current URL
      const urlBefore = page.url();
      console.log(`URL before click: ${urlBefore}`);
      
      // Click cart
      await cartBtn.click();
      console.log('✓ Cart button clicked');
      
      // Wait for navigation
      await page.waitForTimeout(1000);
      
      // Get URL after
      const urlAfter = page.url();
      console.log(`URL after click: ${urlAfter}`);
      
      // Check console logs
      console.log('\n--- Console Logs ---');
      consoleLogs.forEach(log => console.log(log));
      
      // Check errors
      if (errors.length > 0) {
        console.log('\n--- Page Errors ---');
        errors.forEach(e => console.log(e));
      }
      
      // Determine result
      if (urlAfter.includes('/cart') || urlAfter.includes('cart')) {
        console.log('\n✅ CART NAVIGATION: WORKING');
      } else {
        console.log('\n❌ CART NAVIGATION: NOT WORKING');
        console.log(`Expected URL to contain 'cart', got: ${urlAfter}`);
      }
    } else {
      console.log('❌ Cart button not found');
    }
  } catch (e) {
    console.error('Error:', e.message);
  } finally {
    await browser.close();
  }
}

testCartNav();
