const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext();
  const page = await context.newPage();
  
  const errors = [];
  page.on("console", msg => {
    if (msg.type() === "error") {
      errors.push(msg.text());
    }
  });
  page.on("pageerror", error => {
    errors.push("PAGE ERROR: " + error.message);
  });
  
  try {
    console.log("Going to login page...");
    await page.goto("http://localhost:5177/#/login", { waitUntil: "networkidle", timeout: 15000 });
    await page.waitForTimeout(1000);
    
    console.log("Looking for login form...");
    const emailInput = await page.$("input[type=\"email\"], input[name=\"email\"], input[placeholder*=\"email\" i]");
    const passwordInput = await page.$("input[type=\"password\"]");
    
    if (emailInput && passwordInput) {
      await emailInput.fill("test@example.com");
      await passwordInput.fill("TestPassword123!");
      console.log("Filled login form");
      
      const loginButton = await page.$("button[type=\"submit\"], button:has-text(\"Login\"), button:has-text(\"Sign In\")");
      if (loginButton) {
        await loginButton.click();
        console.log("Clicked login button");
        await page.waitForTimeout(3000);
        console.log("Current URL after login:", page.url());
      }
    } else {
      console.log("Login form inputs not found, checking page content...");
      const content = await page.textContent("body");
      console.log("Page content preview:", content.slice(0, 500));
    }
    
    console.log("\nNavigating to profile page...");
    await page.goto("http://localhost:5177/#/profile", { waitUntil: "networkidle", timeout: 15000 });
    await page.waitForTimeout(2000);
    console.log("Profile page URL:", page.url());
    console.log("Errors on profile:", JSON.stringify(errors));
    
    for (let i = 1; i <= 5; i++) {
      console.log("\n--- Profile Refresh " + i + " ---");
      const errsBefore = errors.length;
      await page.reload({ waitUntil: "networkidle", timeout: 15000 });
      await page.waitForTimeout(2000);
      console.log("URL after refresh:", page.url());
      console.log("New errors:", JSON.stringify(errors.slice(errsBefore)));
      const content = await page.textContent("body");
      console.log("Page has content:", content.length > 100);
    }
    
  } catch (e) {
    console.error("Test error:", e.message);
  }
  
  await browser.close();
  console.log("\n=== All Errors ===");
  console.log(JSON.stringify(errors, null, 2));
})();
