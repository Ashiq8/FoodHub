import { chromium } from 'playwright';
import * as https from 'https';
import * as http from 'http';

// Check if we can connect to the preview URL
async function checkPreviewUrl() {
  console.log('=== CHECKING DEPLOYED PREVIEW URL ===\n');
  
  const previewUrl = 'https://preview-ae9f9daa-6884-423b-903e-b800d484ac27.doable.dev';
  
  console.log(`Testing connectivity to: ${previewUrl}`);
  
  // Try with Node.js HTTPS (which might have different SSL handling)
  return new Promise((resolve) => {
    https.get(previewUrl, { rejectUnauthorized: false }, (res) => {
      console.log(`Status: ${res.statusCode}`);
      console.log(`Headers:`, JSON.stringify(res.headers, null, 2).slice(0, 500));
      resolve({ success: true, status: res.statusCode });
    }).on('error', (err) => {
      console.log(`Error: ${err.message}`);
      resolve({ success: false, error: err.message });
    });
  });
}

async function tryPlaywrightWithProxy() {
  console.log('\n=== TRYING WITH PLAYWRIGHT (SSL BYPASS) ===\n');
  
  const previewUrl = 'https://preview-ae9f9daa-6884-423b-903e-b800d484ac27.doable.dev';
  
  // Try different browser launch options
  const launchOptions = [
    {
      name: 'Default with ignoreHTTPSErrors',
      launch: { headless: true, args: ['--no-sandbox'] },
      context: { ignoreHTTPSErrors: true }
    },
    {
      name: 'With all SSL bypass flags',
      launch: { 
        headless: true, 
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox', 
          '--ignore-certificate-errors',
          '--ignore-ssl-errors',
          '--disable-web-security',
          '--allow-insecure-localhost',
          '--disable-certificate-verification'
        ] 
      },
      context: { ignoreHTTPSErrors: true }
    },
    {
      name: 'With proxy bypass',
      launch: { 
        headless: true, 
        args: [
          '--no-sandbox',
          '--proxy-bypass-list=*',
          '--proxy-server="direct://"'
        ] 
      },
      context: { ignoreHTTPSErrors: true }
    }
  ];
  
  for (const opts of launchOptions) {
    console.log(`Trying: ${opts.name}`);
    try {
      const browser = await chromium.launch(opts.launch);
      const context = await browser.newContext(opts.context);
      const page = await context.newPage();
      
      const networkRequests = [];
      page.on('request', request => {
        if (request.url().includes('supabase.co')) {
          networkRequests.push(request.url());
        }
      });
      
      await page.goto(previewUrl, { timeout: 15000 });
      console.log(`  ✓ Connected! URL: ${page.url()}`);
      
      // Wait for any network requests
      await page.waitForTimeout(3000);
      
      if (networkRequests.length > 0) {
        console.log(`  Network requests to Supabase: ${networkRequests.length}`);
        networkRequests.forEach(url => {
          const match = url.match(/https?:\/\/([a-z0-9]+)\.supabase\.co/);
          if (match) {
            console.log(`    Project: ${match[1]}`);
          }
        });
      }
      
      await browser.close();
      return { success: true };
    } catch (error) {
      console.log(`  ✗ Failed: ${error.message.split('\n')[0]}`);
      try {
        await browser?.close();
      } catch (e) {}
    }
  }
  
  return { success: false };
}

async function main() {
  const previewCheck = await checkPreviewUrl();
  
  if (previewCheck.success || previewCheck.error?.includes('SSL')) {
    const playwrightResult = await tryPlaywrightWithProxy();
    
    if (!playwrightResult.success) {
      console.log('\nCould not connect to preview URL with browser.');
      console.log('The SSL error suggests the preview is not accessible from this environment.');
    }
  }
  
  console.log('\n=== CONCLUSION ===');
  console.log('Based on bundle analysis:');
  console.log('  - The compiled JavaScript bundle contains: https://lmnntlbmihadsrimmghu.supabase.co');
  console.log('  - This is the WRONG project (old Supabase project)');
  console.log('  - The correct project should be: mwjtdojbluglbhpgfyhn.supabase.co');
  console.log('\n  The .env.production.local file has the CORRECT project configured,');
  console.log('  but the dist folder was built with the wrong configuration.');
  console.log('  The application needs to be rebuilt.');
}

main().catch(console.error);
