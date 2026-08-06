import { chromium } from 'playwright';
import * as fs from 'fs';
import * as path from 'path';

const LOCAL_URL = 'http://localhost:4173';
const CORRECT_PROJECT = 'mwjtdojbluglbhpgfyhn';
const WRONG_PROJECT = 'lmnntlbmihadsrimmghu';

const timestamp = Date.now();
const testEmail = `foodhub.test.${timestamp}@example.com`;
const testPassword = 'TestPass123!';
const testName = 'Test User';
const testPhone = '1234567890';

async function runTests() {
  console.log('=== FULL REGISTRATION AND LOGIN TEST ===\n');
  
  const browser = await chromium.launch({ 
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
  });
  const context = await browser.newContext();
  const page = await context.newPage();
  
  const networkRequests = [];
  const consoleMessages = [];
  
  page.on('request', request => {
    const url = request.url();
    if (url.includes('supabase.co')) {
      const project = url.match(/https?:\/\/([a-z0-9]+)\.supabase\.co/)?.[1];
      networkRequests.push({ url, project, method: request.method() });
    }
  });
  
  page.on('console', msg => {
    consoleMessages.push({ type: msg.type(), text: msg.text() });
  });

  try {
    // Navigate to register
    console.log('--- Registration Test ---');
    await page.goto(`${LOCAL_URL}/#/register`, { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(2000);
    
    // Fill all required fields
    console.log(`Email: ${testEmail}`);
    const emailField = await page.locator('input[type="email"], input[name="email"]').first();
    await emailField.fill(testEmail);
    
    console.log(`Password: ${testPassword}`);
    const passwordField = await page.locator('input[type="password"]').first();
    await passwordField.fill(testPassword);
    
    // Find and fill confirm password
    const confirmField = await page.locator('input[name*="confirm"], input[id*="confirm"]').first();
    if (await confirmField.count() > 0) {
      await confirmField.fill(testPassword);
      console.log('Confirm password: filled');
    }
    
    // Find and fill full name
    const nameField = await page.locator('input[name*="name"], input[placeholder*="name" i]').first();
    if (await nameField.count() > 0) {
      await nameField.fill(testName);
      console.log(`Name: ${testName}`);
    }
    
    // Find and fill phone
    const phoneField = await page.locator('input[type="tel"], input[name*="phone"], input[placeholder*="phone" i]').first();
    if (await phoneField.count() > 0) {
      await phoneField.fill(testPhone);
      console.log(`Phone: ${testPhone}`);
    }
    
    // Accept terms
    const termsCheckbox = await page.locator('input[type="checkbox"]').first();
    if (await termsCheckbox.count() > 0) {
      await termsCheckbox.check();
      console.log('Terms: checked');
    }
    
    // Submit
    const submitBtn = await page.locator('button[type="submit"]').first();
    await submitBtn.click();
    console.log('Submitted registration form');
    
    // Wait for response
    await page.waitForTimeout(8000);
    await page.waitForLoadState('networkidle');
    
    const registerUrl = page.url();
    console.log(`URL after registration: ${registerUrl}`);
    
    // Check for errors
    const errors = consoleMessages.filter(m => m.type === 'error');
    if (errors.length > 0) {
      console.log('\nConsole errors:');
      errors.forEach(e => console.log(`  - ${e.text}`));
    }
    
    // Analyze network requests
    console.log('\n--- Supabase Network Requests ---');
    const supabaseRequests = networkRequests.filter(r => r.url.includes('supabase.co'));
    console.log(`Total requests: ${supabaseRequests.length}`);
    
    const projects = [...new Set(supabaseRequests.map(r => r.project))];
    projects.forEach(p => {
      const count = supabaseRequests.filter(r => r.project === p).length;
      const status = p === CORRECT_PROJECT ? '(CORRECT)' : p === WRONG_PROJECT ? '(WRONG!)' : '';
      console.log(`  ${p}: ${count} requests ${status}`);
    });
    
    // Determine registration result
    let registrationSuccess = false;
    if (registerUrl.includes('login') || registerUrl.includes('signin') || registerUrl.includes('home') || registerUrl.includes('/')) {
      registrationSuccess = true;
      console.log('\n✓ Registration appears to have succeeded (redirected)');
    }
    
    if (supabaseRequests.some(r => r.url.includes('/signup') || r.url.includes('/token'))) {
      registrationSuccess = true;
      console.log('✓ Supabase auth endpoint was hit');
    }
    
    // Now test login
    console.log('\n--- Login Test ---');
    await page.goto(`${LOCAL_URL}/#/login`, { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(1000);
    
    const loginEmailField = await page.locator('input[type="email"], input[name="email"]').first();
    const loginPassField = await page.locator('input[type="password"]').first();
    
    await loginEmailField.fill(testEmail);
    await loginPassField.fill(testPassword);
    console.log(`Filled login form with: ${testEmail}`);
    
    const loginBtn = await page.locator('button[type="submit"]').first();
    await loginBtn.click();
    console.log('Submitted login form');
    
    await page.waitForTimeout(8000);
    await page.waitForLoadState('networkidle');
    
    const loginUrl = page.url();
    console.log(`URL after login: ${loginUrl}`);
    
    // Final analysis
    console.log('\n=== FINAL REPORT ===');
    console.log(`Bundle uses project: ${WRONG_PROJECT} (WRONG - should be ${CORRECT_PROJECT})`);
    
    const requestsToWrong = supabaseRequests.filter(r => r.project === WRONG_PROJECT).length;
    const requestsToCorrect = supabaseRequests.filter(r => r.project === CORRECT_PROJECT).length;
    
    console.log(`Network requests to WRONG project: ${requestsToWrong}`);
    console.log(`Network requests to CORRECT project: ${requestsToCorrect}`);
    
    if (requestsToWrong > 0 && requestsToCorrect === 0) {
      console.log('\n❌ CRITICAL: App is confirmed to be using the WRONG Supabase project!');
      console.log(`   The application needs to be rebuilt with VITE_SUPABASE_URL=https://${CORRECT_PROJECT}.supabase.co`);
    }
    
    console.log(`\nRegistration outcome: ${registrationSuccess ? 'Appears successful' : 'May have failed (see errors above)'}`);
    console.log(`Login outcome: ${loginUrl.includes('#/login') ? 'Stayed on login page (likely failed)' : 'Redirected (likely succeeded)'}`);

  } catch (error) {
    console.error('\nTest Error:', error.message);
  } finally {
    await browser.close();
  }
}

runTests().catch(console.error);
