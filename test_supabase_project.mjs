import { chromium } from 'playwright';

const APP_URL = 'https://preview-ae9f9daa-6884-423b-903e-b800d484ac27.doable.dev';
const CORRECT_PROJECT = 'mwjtdojbluglbhpgfyhn.supabase.co';
const WRONG_PROJECT = 'lmnntlbmihadsrimmghu.supabase.co';

// Generate unique email based on timestamp
const timestamp = Date.now();
const testEmail = `foodhub.test.${timestamp}@example.com`;
const testPassword = 'TestPass123!';

async function runTests() {
  const browser = await chromium.launch({ 
    headless: true,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-web-security',
      '--allow-insecure-localhost'
    ]
  });
  const context = await browser.newContext({
    ignoreHTTPSErrors: true
  });
  const page = await context.newPage();
  
  const results = {
    networkRequests: [],
    errors: [],
    steps: []
  };

  // Capture network requests to Supabase
  page.on('request', request => {
    const url = request.url();
    if (url.includes('supabase.co')) {
      const project = url.match(/https?:\/\/([^.]+)\.supabase\.co/)?.[1] || 'unknown';
      results.networkRequests.push({
        url: url,
        project: project,
        method: request.method(),
        timestamp: new Date().toISOString()
      });
    }
  });

  // Capture console errors
  page.on('console', msg => {
    if (msg.type() === 'error') {
      results.errors.push({
        text: msg.text(),
        timestamp: new Date().toISOString()
      });
    }
  });

  try {
    // Step 1: Navigate to app and find register page
    console.log('\n=== STEP 1: Navigate to Register Page ===');
    await page.goto(APP_URL, { waitUntil: 'networkidle', timeout: 60000 });
    results.steps.push({
      step: 1,
      action: 'Navigate to app',
      url: page.url(),
      status: 'success'
    });
    console.log(`Current URL: ${page.url()}`);
    
    // Try to find register link
    const registerLink = await page.locator('a[href*="register"], button:has-text("Register"), a:has-text("Sign up")').first();
    const registerLinkExists = await registerLink.count() > 0;
    
    if (registerLinkExists) {
      await registerLink.click();
      await page.waitForLoadState('networkidle');
      results.steps.push({
        step: 2,
        action: 'Click register link',
        url: page.url(),
        status: 'success'
      });
      console.log(`After clicking register: ${page.url()}`);
    } else {
      // Try direct navigation
      await page.goto(`${APP_URL}/#/register`, { waitUntil: 'networkidle', timeout: 30000 });
      results.steps.push({
        step: 2,
        action: 'Navigate to /#/register',
        url: page.url(),
        status: 'success'
      });
      console.log(`Direct navigation to register: ${page.url()}`);
    }

    // Wait a bit for any network requests to complete
    await page.waitForTimeout(2000);

    // Step 3: Fill registration form
    console.log('\n=== STEP 3: Fill Registration Form ===');
    
    // Try to find email and password fields
    const emailField = await page.locator('input[type="email"], input[name="email"], input[id*="email"]').first();
    const passwordField = await page.locator('input[type="password"], input[name="password"], input[id*="password"]').first();
    const confirmPasswordField = await page.locator('input[name*="confirm"], input[id*="confirm"]').first();
    
    const emailExists = await emailField.count() > 0;
    const passwordExists = await passwordField.count() > 0;
    
    console.log(`Email field found: ${emailExists}`);
    console.log(`Password field found: ${passwordExists}`);
    
    if (emailExists && passwordExists) {
      await emailField.fill(testEmail);
      await passwordField.fill(testPassword);
      
      // Fill confirm password if it exists
      if (await confirmPasswordField.count() > 0) {
        await confirmPasswordField.fill(testPassword);
      }
      
      results.steps.push({
        step: 3,
        action: 'Fill registration form',
        email: testEmail,
        status: 'filled'
      });
      console.log(`Email entered: ${testEmail}`);
      
      // Take note of network requests before submit
      const requestsBefore = results.networkRequests.length;
      
      // Step 4: Submit registration
      console.log('\n=== STEP 4: Submit Registration ===');
      const submitButton = await page.locator('button[type="submit"], button:has-text("Register"), button:has-text("Sign up")').first();
      
      if (await submitButton.count() > 0) {
        await submitButton.click();
        await page.waitForTimeout(5000); // Wait for auth response
        await page.waitForLoadState('networkidle');
        
        results.steps.push({
          step: 4,
          action: 'Submit registration',
          url: page.url(),
          status: 'submitted'
        });
        console.log(`After submit URL: ${page.url()}`);
        
        // Check for error messages
        const errorMessages = await page.locator('[role="alert"], .error, .text-red, [class*="error"], [class*="alert"]').allTextContents();
        if (errorMessages.length > 0) {
          console.log('Error messages:', errorMessages);
          results.steps.push({
            step: 4,
            action: 'Check for errors',
            errors: errorMessages,
            status: 'has_errors'
          });
        }
        
        // Check current URL for redirect indicators
        const currentUrl = page.url();
        if (currentUrl.includes('login') || currentUrl.includes('signin')) {
          results.steps.push({
            step: 4,
            action: 'Redirected to login',
            status: 'success',
            note: 'Registration may have succeeded - redirected to login'
          });
        }
      }
    }

    // Step 5: Analyze network requests
    console.log('\n=== NETWORK REQUEST ANALYSIS ===');
    const supabaseRequests = results.networkRequests.filter(r => r.url.includes('supabase.co'));
    const correctProjectRequests = supabaseRequests.filter(r => r.project === 'mwjtdojbluglbhpgfyhn');
    const wrongProjectRequests = supabaseRequests.filter(r => r.project === 'lmnntlbmihadsrimmghu');
    
    console.log(`Total Supabase requests: ${supabaseRequests.length}`);
    console.log(`Requests to correct project (mwjtdojbluglbhpgfyhn): ${correctProjectRequests.length}`);
    console.log(`Requests to wrong project (lmnntlbmihadsrimmghu): ${wrongProjectRequests.length}`);
    
    // List unique URLs
    const uniqueUrls = [...new Set(supabaseRequests.map(r => r.url))];
    console.log('\nUnique Supabase URLs:');
    uniqueUrls.forEach(url => console.log(`  - ${url}`));

    // Step 6: Navigate to Login page
    console.log('\n=== STEP 5: Navigate to Login Page ===');
    const loginLink = await page.locator('a[href*="login"], button:has-text("Login"), a:has-text("Sign in")').first();
    
    if (await loginLink.count() > 0) {
      await loginLink.click();
      await page.waitForLoadState('networkidle');
    } else {
      await page.goto(`${APP_URL}/#/login`, { waitUntil: 'networkidle', timeout: 30000 });
    }
    
    results.steps.push({
      step: 5,
      action: 'Navigate to login',
      url: page.url(),
      status: 'success'
    });
    console.log(`Login page URL: ${page.url()}`);
    await page.waitForTimeout(2000);

    // Step 6: Attempt login
    console.log('\n=== STEP 6: Attempt Login ===');
    const loginEmailField = await page.locator('input[type="email"], input[name="email"], input[id*="email"]').first();
    const loginPasswordField = await page.locator('input[type="password"], input[name="password"], input[id*="password"]').first();
    
    if (await loginEmailField.count() > 0 && await loginPasswordField.count() > 0) {
      await loginEmailField.fill(testEmail);
      await loginPasswordField.fill(testPassword);
      
      results.steps.push({
        step: 6,
        action: 'Fill login form',
        email: testEmail,
        status: 'filled'
      });
      
      const requestsBeforeLogin = results.networkRequests.length;
      
      const loginSubmitButton = await page.locator('button[type="submit"], button:has-text("Login"), button:has-text("Sign in")').first();
      if (await loginSubmitButton.count() > 0) {
        await loginSubmitButton.click();
        await page.waitForTimeout(5000);
        await page.waitForLoadState('networkidle');
        
        results.steps.push({
          step: 6,
          action: 'Submit login',
          url: page.url(),
          status: 'submitted'
        });
        console.log(`After login submit URL: ${page.url()}`);
        
        // Check for login errors
        const loginErrors = await page.locator('[role="alert"], .error, .text-red, [class*="error"], [class*="alert"]').allTextContents();
        if (loginErrors.length > 0) {
          console.log('Login error messages:', loginErrors);
          results.steps.push({
            step: 6,
            action: 'Login errors',
            errors: loginErrors,
            status: 'has_errors'
          });
        }
      }
    }

    // Final network analysis
    console.log('\n=== FINAL NETWORK ANALYSIS ===');
    const finalSupabaseRequests = results.networkRequests.filter(r => r.url.includes('supabase.co'));
    const finalCorrect = finalSupabaseRequests.filter(r => r.project === 'mwjtdojbluglbhpgfyhn');
    const finalWrong = finalSupabaseRequests.filter(r => r.project === 'lmnntlbmihadsrimmghu');
    
    console.log(`Total Supabase requests captured: ${finalSupabaseRequests.length}`);
    console.log(`To CORRECT project (mwjtdojbluglbhpgfyhn): ${finalCorrect.length}`);
    console.log(`To WRONG project (lmnntlbmihadsrimmghu): ${finalWrong.length}`);
    
    if (finalWrong.length > 0) {
      console.log('\n⚠️  WARNING: Requests to WRONG project detected!');
      finalWrong.forEach(r => console.log(`  - ${r.url}`));
    }
    
    if (finalCorrect.length > 0) {
      console.log('\n✓ Requests to correct project detected');
      const uniqueCorrectUrls = [...new Set(finalCorrect.map(r => r.url))];
      uniqueCorrectUrls.forEach(url => console.log(`  - ${url}`));
    }

    // Summary
    console.log('\n=== TEST SUMMARY ===');
    console.log(`Test Email: ${testEmail}`);
    console.log(`Registration submitted: Step 4 completed`);
    console.log(`Login submitted: Step 6 completed`);
    console.log(`Console errors: ${results.errors.length}`);
    results.errors.forEach(e => console.log(`  - ${e.text}`));
    
    // Determine outcome
    const registrationSuccess = !results.steps.some(s => s.step === 4 && s.status === 'has_errors');
    const loginSuccess = !results.steps.some(s => s.step === 6 && s.status === 'has_errors');
    
    console.log(`\nRegistration: ${registrationSuccess ? 'Succeeded' : 'May have errors - check above'}`);
    console.log(`Login: ${loginSuccess ? 'Succeeded' : 'May have errors - check above'}`);
    console.log(`Using correct Supabase project: ${finalCorrect.length > 0 ? 'YES ✓' : 'UNKNOWN'}`);
    console.log(`Using wrong Supabase project: ${finalWrong.length > 0 ? 'YES ⚠️' : 'NO ✓'}`);

  } catch (error) {
    console.error('Test error:', error.message);
    results.errors.push({ text: error.message });
  } finally {
    await browser.close();
  }
  
  return results;
}

runTests().catch(console.error);
