import { chromium } from 'playwright';
import * as fs from 'fs';
import * as path from 'path';

const LOCAL_URL = 'http://localhost:4173';
const CORRECT_PROJECT = 'mwjtdojbluglbhpgfyhn';
const WRONG_PROJECT = 'lmnntlbmihadsrimmghu';

const timestamp = Date.now();
const testEmail = `foodhub.test.${timestamp}@example.com`;
const testPassword = 'TestPass123!';

async function runTests() {
  console.log('=== FOODHUB FUNCTIONAL TEST ===\n');
  
  // First, verify the bundled configuration
  console.log('=== BUNDLE CONFIGURATION ANALYSIS ===');
  const bundlePath = path.join(process.cwd(), 'dist/assets/index--6I8Oe-Z.js');
  const bundleContent = fs.readFileSync(bundlePath, 'utf8');
  
  const supabaseUrlMatch = bundleContent.match(/https:\/\/([a-z0-9]+)\.supabase\.co/);
  if (supabaseUrlMatch) {
    const projectId = supabaseUrlMatch[1];
    console.log(`Bundled Supabase URL: ${supabaseUrlMatch[0]}`);
    console.log(`Bundled Project ID: ${projectId}`);
    console.log(`\n✓ CORRECT project (${CORRECT_PROJECT}): ${projectId === CORRECT_PROJECT ? 'YES' : 'NO'}`);
    console.log(`⚠ WRONG project (${WRONG_PROJECT}): ${projectId === WRONG_PROJECT ? 'YES - THIS IS THE PROBLEM!' : 'NO'}`);
  } else {
    console.log('No Supabase URL found in bundle');
  }
  
  // Check environment files
  console.log('\n=== ENVIRONMENT FILES ===');
  const envProduction = fs.readFileSync(path.join(process.cwd(), '.env.production.local'), 'utf8');
  const envMatch = envProduction.match(/VITE_SUPABASE_URL=https:\/\/([a-z0-9]+)\.supabase\.co/);
  if (envMatch) {
    console.log(`.env.production.local Project ID: ${envMatch[1]}`);
    console.log(`Is CORRECT: ${envMatch[1] === CORRECT_PROJECT}`);
  }
  
  // Now test the application
  console.log('\n=== FUNCTIONAL TEST ON LOCAL SERVER ===');
  const browser = await chromium.launch({ 
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
  });
  const context = await browser.newContext();
  const page = await context.newPage();
  
  const networkRequests = [];
  const consoleErrors = [];
  
  // Capture all network requests
  page.on('request', request => {
    const url = request.url();
    if (url.includes('supabase.co')) {
      networkRequests.push({
        url,
        project: url.match(/https?:\/\/([a-z0-9]+)\.supabase\.co/)?.[1],
        method: request.method()
      });
    }
  });
  
  page.on('console', msg => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });

  try {
    // Navigate to app
    console.log(`\nNavigating to: ${LOCAL_URL}`);
    await page.goto(LOCAL_URL, { waitUntil: 'networkidle', timeout: 30000 });
    console.log(`Current URL: ${page.url()}`);
    
    // Check page title
    const title = await page.title();
    console.log(`Page title: ${title}`);
    
    // Navigate to register
    console.log('\n--- Register Page ---');
    await page.goto(`${LOCAL_URL}/#/register`, { waitUntil: 'networkidle', timeout: 30000 });
    console.log(`Register URL: ${page.url()}`);
    
    // Wait for form to load
    await page.waitForTimeout(2000);
    
    // Check for email and password fields
    const emailField = await page.locator('input[type="email"], input[name="email"]').first();
    const passwordField = await page.locator('input[type="password"]').first();
    
    const emailExists = await emailField.count() > 0;
    const passwordExists = await passwordField.count() > 0;
    
    console.log(`Email field found: ${emailExists}`);
    console.log(`Password field found: ${passwordExists}`);
    
    if (emailExists && passwordExists) {
      // Fill form
      await emailField.fill(testEmail);
      await passwordField.fill(testPassword);
      console.log(`\nFilled form with email: ${testEmail}`);
      
      // Submit
      const submitBtn = await page.locator('button[type="submit"]').first();
      if (await submitBtn.count() > 0) {
        await submitBtn.click();
        console.log('Clicked submit button');
        
        // Wait for response
        await page.waitForTimeout(5000);
        await page.waitForLoadState('networkidle');
        
        // Check for errors
        const errorElements = await page.locator('.error, [role="alert"], .text-red-500').all();
        const errors = [];
        for (const el of errorElements) {
          errors.push(await el.textContent());
        }
        
        if (errors.length > 0) {
          console.log('\nRegistration errors:');
          errors.forEach(e => console.log(`  - ${e}`));
        }
        
        console.log(`URL after submit: ${page.url()}`);
      }
    }
    
    // Check network requests
    console.log('\n--- Network Requests to Supabase ---');
    console.log(`Total requests: ${networkRequests.length}`);
    
    if (networkRequests.length > 0) {
      const projects = [...new Set(networkRequests.map(r => r.project))];
      console.log('Projects targeted:');
      projects.forEach(p => {
        const count = networkRequests.filter(r => r.project === p).length;
        console.log(`  - ${p}: ${count} requests`);
      });
      
      // Check for specific projects
      const correctRequests = networkRequests.filter(r => r.project === CORRECT_PROJECT);
      const wrongRequests = networkRequests.filter(r => r.project === WRONG_PROJECT);
      
      console.log(`\nRequests to CORRECT project (${CORRECT_PROJECT}): ${correctRequests.length}`);
      console.log(`Requests to WRONG project (${WRONG_PROJECT}): ${wrongRequests.length}`);
    } else {
      console.log('No Supabase requests captured');
      console.log('Note: This may indicate Supabase client is not initialized');
    }
    
    // Try login
    console.log('\n--- Login Page ---');
    await page.goto(`${LOCAL_URL}/#/login`, { waitUntil: 'networkidle', timeout: 30000 });
    console.log(`Login URL: ${page.url()}`);
    
    await page.waitForTimeout(1000);
    
    const loginEmail = await page.locator('input[type="email"], input[name="email"]').first();
    const loginPass = await page.locator('input[type="password"]').first();
    
    if (await loginEmail.count() > 0 && await loginPass.count() > 0) {
      await loginEmail.fill(testEmail);
      await loginPass.fill(testPassword);
      
      const loginBtn = await page.locator('button[type="submit"]').first();
      if (await loginBtn.count() > 0) {
        await loginBtn.click();
        console.log('Submitted login form');
        
        await page.waitForTimeout(5000);
        await page.waitForLoadState('networkidle');
        
        console.log(`URL after login: ${page.url()}`);
      }
    }
    
    // Final network check
    console.log('\n--- Final Network Analysis ---');
    console.log(`Total Supabase requests: ${networkRequests.length}`);
    
    const finalCorrect = networkRequests.filter(r => r.project === CORRECT_PROJECT);
    const finalWrong = networkRequests.filter(r => r.project === WRONG_PROJECT);
    
    console.log(`To CORRECT project (${CORRECT_PROJECT}): ${finalCorrect.length}`);
    console.log(`To WRONG project (${WRONG_PROJECT}): ${finalWrong.length}`);
    
    // Summary
    console.log('\n=== TEST SUMMARY ===');
    console.log(`Bundle Project ID: ${supabaseUrlMatch?.[1] || 'Unknown'}`);
    console.log(`Network requests to ${CORRECT_PROJECT}: ${finalCorrect.length}`);
    console.log(`Network requests to ${WRONG_PROJECT}: ${finalWrong.length}`);
    
    if (finalWrong.length > 0 || (supabaseUrlMatch && supabaseUrlMatch[1] === WRONG_PROJECT)) {
      console.log('\n❌ RESULT: App is using the WRONG Supabase project!');
      console.log(`   Expected: ${CORRECT_PROJECT}.supabase.co`);
      console.log(`   Actual: ${WRONG_PROJECT}.supabase.co`);
    } else if (finalCorrect.length > 0 || (supabaseUrlMatch && supabaseUrlMatch[1] === CORRECT_PROJECT)) {
      console.log('\n✓ RESULT: App is using the CORRECT Supabase project!');
    }
    
    if (consoleErrors.length > 0) {
      console.log('\nConsole Errors:');
      consoleErrors.forEach(e => console.log(`  - ${e}`));
    }

  } catch (error) {
    console.error('\nTest Error:', error.message);
  } finally {
    await browser.close();
  }
}

runTests().catch(console.error);
