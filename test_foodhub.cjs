const { chromium } = require('playwright');
const fs = require('fs');
const https = require('https');
const http = require('http');

const HTTPS_URL = 'https://preview-ae9f9daa-6884-423b-903e-b800d484ac27.doable.dev';
const HTTP_URL = 'http://preview-ae9f9daa-6884-423b-903e-b800d484ac27.doable.dev';
const RESULTS_FILE = '/tmp/test_results.json';

// Simple fetch function using Node's http/https modules
function fetchUrl(url, headers = {}) {
  return new Promise((resolve, reject) => {
    const protocol = url.startsWith('https') ? https : http;
    const options = {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        ...headers
      },
      timeout: 15000
    };
    
    protocol.get(url, options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: data }));
    }).on('error', reject).on('timeout', () => reject(new Error('Request timeout')));
  });
}

// Cache for fetched pages
const pageCache = {};

async function fetchPage(url) {
  if (pageCache[url]) return pageCache[url];
  try {
    const response = await fetchUrl(url);
    if (response.status === 200) {
      pageCache[url] = response.body;
      return response.body;
    }
    return null;
  } catch (err) {
    console.log('  fetchUrl error:', err.message);
    return null;
  }
}

(async () => {
  let browser;
  try {
    browser = await chromium.launch({ 
      headless: true,
      args: [
        '--ignore-certificate-errors',
        '--ignore-ssl-errors',
        '--disable-web-security',
        '--no-sandbox',
        '--disable-setuid-sandbox'
      ]
    });
  } catch (launchErr) {
    console.error('Failed to launch browser:', launchErr.message);
    process.exit(1);
  }
  
  const context = await browser.newContext({ 
    viewport: { width: 1280, height: 720 },
    ignoreHTTPSErrors: true
  });
  const page = await context.newPage();
  
  // Check if the preview URL is valid (not a parking page)
  const previewCheck = await fetchUrl(HTTP_URL + '/');
  const isParkingPage = previewCheck.body.includes('godaddy') || 
                         previewCheck.body.includes('forsale') || 
                         previewCheck.body.includes('Temporary Redirect') ||
                         previewCheck.body.includes('Access Denied');
  
  const results = {
    timestamp: new Date().toISOString(),
    baseUrl: HTTPS_URL,
    pages: [],
    environmentNote: isParkingPage ? 
      'PREVIEW URL EXPIRED/INVALID: The preview URL is redirecting to a parking page. The deployment may have expired or the domain is no longer available.' :
      'Testing environment has SSL certificate issues. Using request interception to proxy requests.'
  };
  
  // Set up route interception to bypass SSL
  await page.route('**/*', async (route) => {
    const request = route.request();
    let url = request.url();
    
    // Skip non-http(s) requests
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      await route.continue();
      return;
    }
    
    // Replace https with http for our target domain
    let httpUrl = url.replace('https://preview-', 'http://preview-');
    
    try {
      const response = await fetchUrl(httpUrl);
      if (response && response.body) {
        // Determine content type based on URL
        let contentType = 'text/html';
        if (url.endsWith('.js') || url.includes('.js?')) {
          contentType = 'application/javascript';
        } else if (url.endsWith('.css') || url.includes('.css?')) {
          contentType = 'text/css';
        } else if (url.endsWith('.json') || url.includes('.json?')) {
          contentType = 'application/json';
        } else if (url.endsWith('.png')) {
          contentType = 'image/png';
        } else if (url.endsWith('.jpg') || url.endsWith('.jpeg')) {
          contentType = 'image/jpeg';
        } else if (url.endsWith('.svg')) {
          contentType = 'image/svg+xml';
        }
        
        await route.fulfill({
          status: response.status || 200,
          contentType: contentType,
          body: response.body
        });
      } else {
        await route.abort();
      }
    } catch (err) {
      // Try continuing the request for unhandled routes
      try {
        await route.continue();
      } catch (continueErr) {
        await route.abort();
      }
    }
  });
  
  if (isParkingPage) {
    console.log('\n!!! PREVIEW URL WARNING !!!');
    console.log('The preview URL appears to be a parking page or expired deployment.');
    console.log('Status:', previewCheck.status);
    if (previewCheck.headers.location) {
      console.log('Redirects to:', previewCheck.headers.location);
    }
    console.log('Content preview:', previewCheck.body.substring(0, 200));
    console.log('!!! PREVIEW URL WARNING !!!\n');
  }
  
  let restaurantId = null;
  
  // Test 1: HOME
  console.log('\n=== Testing HOME (/) ===');
  let errors = [];
  page.removeAllListeners('console');
  page.removeAllListeners('pageerror');
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
  page.on('pageerror', err => errors.push(err.message));
  
  let homeLoaded = false;
  try {
    console.log('  Navigating to:', HTTPS_URL + '/');
    await page.goto(HTTPS_URL + '/', { waitUntil: 'domcontentloaded', timeout: 15000 });
    await page.waitForTimeout(5000); // Give SPA time to render
    homeLoaded = true;
  } catch (err) {
    console.log('  Navigation error:', err.message.substring(0, 100));
  }
  
  if (homeLoaded) {
    const bodyText = await page.textContent('body');
    const hasContent = bodyText.length > 100;
    const isParkingPage = bodyText.includes('godaddy') || bodyText.includes('forsale') || 
                          bodyText.includes('Temporary Redirect') || bodyText.includes('Access Denied');
    
    console.log('  Body text length:', bodyText.length);
    console.log('  Body text preview:', bodyText.substring(0, 200));
    console.log('  Is Parking Page:', isParkingPage ? 'YES - PREVIEW EXPIRED!' : 'NO');
    
    const restaurantCards = await page.locator('[class*="card"], [class*="restaurant"], .restaurant-card, article').count();
    
    await page.screenshot({ path: `/tmp/screenshot_home.png` });
    
    results.pages.push({
      name: 'Home',
      path: '/',
      url: HTTPS_URL + '/',
      status: isParkingPage ? 'expired_preview' : 'loaded',
      consoleErrors: errors,
      hasContent: hasContent,
      contentLength: bodyText.length,
      restaurantCardsFound: restaurantCards,
      isParkingPage: isParkingPage,
      screenshot: '/tmp/screenshot_home.png'
    });
    
    console.log('  Status:', isParkingPage ? 'EXPIRED PREVIEW - Page is parking page' : 'LOADED');
    console.log('  Console Errors:', errors.length > 0 ? errors.join(', ') : 'None');
    console.log('  Has Content:', hasContent ? 'YES' : 'NO');
    console.log('  Restaurant Cards Found:', restaurantCards);
  } else {
    await page.screenshot({ path: `/tmp/screenshot_home_error.png` }).catch(() => {});
    results.pages.push({
      name: 'Home',
      path: '/',
      status: 'failed',
      error: 'Could not load page (SSL/network issues)',
      consoleErrors: errors,
      screenshot: '/tmp/screenshot_home_error.png'
    });
    console.log('  Status: FAILED - SSL/network issues prevent access');
  }
  
  // Test 2: RESTAURANT LISTING
  console.log('\n=== Testing RESTAURANT LISTING (/restaurants) ===');
  errors = [];
  page.removeAllListeners('console');
  page.removeAllListeners('pageerror');
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
  page.on('pageerror', err => errors.push(err.message));
  
  let listingLoaded = false;
  for (const url of [HTTPS_URL + '/#/restaurants', HTTP_URL + '/#/restaurants']) {
    try {
      console.log('  Trying:', url);
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 15000 });
      await page.waitForTimeout(3000);
      listingLoaded = true;
      break;
    } catch (err) {
      if (err.message.includes('ERR_SSL')) continue;
      throw err;
    }
  }
  
  if (listingLoaded) {
    const bodyText = await page.textContent('body');
    const hasContent = bodyText.length > 100;
    const restaurantCards = await page.locator('[class*="card"], [class*="restaurant"], .restaurant-card, article').count();
    
    // Try to get a restaurant ID
    const links = await page.locator('a[href*="restaurant"]').all();
    for (const link of links) {
      const href = await link.getAttribute('href');
      const match = href && href.match(/\/restaurant\/([^\/\?]+)/);
      if (match) {
        restaurantId = match[1];
        break;
      }
    }
    
    await page.screenshot({ path: `/tmp/screenshot_restaurants.png` });
    
    results.pages.push({
      name: 'Restaurant Listing',
      path: '/restaurants',
      url: HTTPS_URL + '/#/restaurants',
      status: 'loaded',
      consoleErrors: errors,
      hasContent: hasContent,
      contentLength: bodyText.length,
      restaurantCardsFound: restaurantCards,
      firstRestaurantId: restaurantId,
      screenshot: '/tmp/screenshot_restaurants.png'
    });
    
    console.log('  Status: LOADED');
    console.log('  Console Errors:', errors.length > 0 ? errors.join(', ') : 'None');
    console.log('  Has Content:', hasContent ? 'YES' : 'NO');
    console.log('  Restaurant Cards Found:', restaurantCards);
    console.log('  First Restaurant ID:', restaurantId || 'Not found');
  } else {
    await page.screenshot({ path: `/tmp/screenshot_restaurants_error.png` }).catch(() => {});
    results.pages.push({
      name: 'Restaurant Listing',
      path: '/restaurants',
      status: 'failed',
      error: 'Could not load page (SSL/network issues)',
      consoleErrors: errors,
      screenshot: '/tmp/screenshot_restaurants_error.png'
    });
    console.log('  Status: FAILED');
  }
  
  // Test 3: RESTAURANT DETAILS
  console.log('\n=== Testing RESTAURANT DETAILS (/restaurant/:id) ===');
  errors = [];
  page.removeAllListeners('console');
  page.removeAllListeners('pageerror');
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
  page.on('pageerror', err => errors.push(err.message));
  
  const detailsId = restaurantId || '1';
  let detailsLoaded = false;
  for (const url of [HTTPS_URL + '/#/restaurant/' + detailsId, HTTP_URL + '/#/restaurant/' + detailsId]) {
    try {
      console.log('  Trying:', url);
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 15000 });
      await page.waitForTimeout(2000);
      detailsLoaded = true;
      break;
    } catch (err) {
      if (err.message.includes('ERR_SSL')) continue;
      throw err;
    }
  }
  
  if (detailsLoaded) {
    const bodyText = await page.textContent('body');
    const hasContent = bodyText.length > 100;
    const hasRestaurantDetails = bodyText.length > 200;
    
    await page.screenshot({ path: `/tmp/screenshot_restaurant_detail.png` });
    
    results.pages.push({
      name: 'Restaurant Details',
      path: '/restaurant/:id',
      url: HTTPS_URL + '/#/restaurant/' + detailsId,
      status: 'loaded',
      consoleErrors: errors,
      hasContent: hasContent,
      contentLength: bodyText.length,
      hasRestaurantDetails: hasRestaurantDetails,
      screenshot: '/tmp/screenshot_restaurant_detail.png'
    });
    
    console.log('  Status: LOADED');
    console.log('  Console Errors:', errors.length > 0 ? errors.join(', ') : 'None');
    console.log('  Has Content:', hasContent ? 'YES' : 'NO');
    console.log('  Restaurant Details Loaded:', hasRestaurantDetails ? 'YES' : 'NO');
  } else {
    await page.screenshot({ path: `/tmp/screenshot_restaurant_detail_error.png` }).catch(() => {});
    results.pages.push({
      name: 'Restaurant Details',
      path: '/restaurant/:id',
      status: 'failed',
      error: 'Could not load page (SSL/network issues)',
      consoleErrors: errors,
      screenshot: '/tmp/screenshot_restaurant_detail_error.png'
    });
    console.log('  Status: FAILED');
  }
  
  // Test 4: FAVORITES
  console.log('\n=== Testing FAVORITES (/favorites) ===');
  errors = [];
  page.removeAllListeners('console');
  page.removeAllListeners('pageerror');
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
  page.on('pageerror', err => errors.push(err.message));
  
  let favoritesLoaded = false;
  for (const url of [HTTPS_URL + '/#/favorites', HTTP_URL + '/#/favorites']) {
    try {
      console.log('  Trying:', url);
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 15000 });
      await page.waitForTimeout(2000);
      favoritesLoaded = true;
      break;
    } catch (err) {
      if (err.message.includes('ERR_SSL')) continue;
      throw err;
    }
  }
  
  if (favoritesLoaded) {
    const bodyText = await page.textContent('body');
    const hasContent = bodyText.length > 50;
    
    await page.screenshot({ path: `/tmp/screenshot_favorites.png` });
    
    results.pages.push({
      name: 'Favorites',
      path: '/favorites',
      url: HTTPS_URL + '/#/favorites',
      status: 'loaded',
      consoleErrors: errors,
      hasContent: hasContent,
      contentLength: bodyText.length,
      screenshot: '/tmp/screenshot_favorites.png'
    });
    
    console.log('  Status: LOADED');
    console.log('  Console Errors:', errors.length > 0 ? errors.join(', ') : 'None');
    console.log('  Has Content:', hasContent ? 'YES' : 'NO (empty state is acceptable)');
  } else {
    await page.screenshot({ path: `/tmp/screenshot_favorites_error.png` }).catch(() => {});
    results.pages.push({
      name: 'Favorites',
      path: '/favorites',
      status: 'failed',
      error: 'Could not load page (SSL/network issues)',
      consoleErrors: errors,
      screenshot: '/tmp/screenshot_favorites_error.png'
    });
    console.log('  Status: FAILED');
  }
  
  // Test 5: RESERVATION
  console.log('\n=== Testing RESERVATION (/reservation/:id) ===');
  errors = [];
  page.removeAllListeners('console');
  page.removeAllListeners('pageerror');
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
  page.on('pageerror', err => errors.push(err.message));
  
  const reservationId = restaurantId || '1';
  let reservationLoaded = false;
  for (const url of [HTTPS_URL + '/#/reservation/' + reservationId, HTTP_URL + '/#/reservation/' + reservationId]) {
    try {
      console.log('  Trying:', url);
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 15000 });
      await page.waitForTimeout(2000);
      reservationLoaded = true;
      break;
    } catch (err) {
      if (err.message.includes('ERR_SSL')) continue;
      throw err;
    }
  }
  
  if (reservationLoaded) {
    const bodyText = await page.textContent('body');
    const hasContent = bodyText.length > 100;
    const hasForm = await page.locator('form, input, select').count() > 0;
    const hasRestaurantInfo = bodyText.toLowerCase().includes('restaurant');
    
    await page.screenshot({ path: `/tmp/screenshot_reservation.png` });
    
    results.pages.push({
      name: 'Reservation',
      path: '/reservation/:id',
      url: HTTPS_URL + '/#/reservation/' + reservationId,
      status: 'loaded',
      consoleErrors: errors,
      hasContent: hasContent,
      contentLength: bodyText.length,
      hasForm: hasForm,
      hasRestaurantInfo: hasRestaurantInfo,
      screenshot: '/tmp/screenshot_reservation.png'
    });
    
    console.log('  Status: LOADED');
    console.log('  Console Errors:', errors.length > 0 ? errors.join(', ') : 'None');
    console.log('  Has Content:', hasContent ? 'YES' : 'NO');
    console.log('  Has Reservation Form:', hasForm ? 'YES' : 'NO');
    console.log('  Has Restaurant Info:', hasRestaurantInfo ? 'YES' : 'NO');
  } else {
    await page.screenshot({ path: `/tmp/screenshot_reservation_error.png` }).catch(() => {});
    results.pages.push({
      name: 'Reservation',
      path: '/reservation/:id',
      status: 'failed',
      error: 'Could not load page (SSL/network issues)',
      consoleErrors: errors,
      screenshot: '/tmp/screenshot_reservation_error.png'
    });
    console.log('  Status: FAILED');
  }
  
  await browser.close();
  
  // Summary
  const totalPages = results.pages.length;
  const passedPages = results.pages.filter(p => p.status === 'loaded').length;
  const failedPages = results.pages.filter(p => p.status === 'failed').length;
  const expiredPages = results.pages.filter(p => p.status === 'expired_preview').length;
  const pagesWithErrors = results.pages.filter(p => p.consoleErrors && p.consoleErrors.length > 0).length;
  const totalErrors = results.pages.reduce((sum, p) => sum + (p.consoleErrors ? p.consoleErrors.length : 0), 0);
  
  results.summary = {
    totalPages: totalPages,
    passed: passedPages,
    failed: failedPages,
    expiredPreview: expiredPages,
    pagesWithConsoleErrors: pagesWithErrors,
    totalConsoleErrors: totalErrors
  };
  
  // Save results
  fs.writeFileSync(RESULTS_FILE, JSON.stringify(results, null, 2));
  console.log('\n=== FINAL SUMMARY ===');
  console.log('Results saved to:', RESULTS_FILE);
  console.log('');
  console.log('Pages Tested:', totalPages);
  console.log('PASSED:', passedPages, '/', totalPages);
  console.log('FAILED:', failedPages, '/', totalPages);
  if (expiredPages > 0) {
    console.log('EXPIRED PREVIEW:', expiredPages, '/', totalPages, '(Preview URL has expired or is not deployed)');
  }
  console.log('Pages with Console Errors:', pagesWithErrors);
  console.log('Total Console Errors:', totalErrors);
  console.log('');
  
  if (totalErrors > 0) {
    console.log('Console Errors Found:');
    results.pages.forEach(p => {
      if (p.consoleErrors && p.consoleErrors.length > 0) {
        console.log(`  ${p.name}: ${p.consoleErrors.length} error(s)`);
        p.consoleErrors.forEach(e => console.log(`    - ${e.substring(0, 200)}`));
      }
    });
  }
  
  // Overall PASS/FAIL - fail if preview is expired or has failed pages or console errors
  const overallPass = expiredPages === 0 && failedPages === 0 && totalErrors === 0;
  console.log('');
  if (expiredPages > 0) {
    console.log('=== OVERALL RESULT: FAIL ✗ - PREVIEW URL EXPIRED ===');
    console.log('The preview URL is not available. Please verify the deployment is still active.');
  } else {
    console.log('=== OVERALL RESULT: ' + (overallPass ? 'PASS ✓' : 'FAIL ✗') + ' ===');
  }
  
})();
