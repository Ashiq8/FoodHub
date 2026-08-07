const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  
  const errors = [];
  page.on("console", msg => {
    if (msg.type() === "error") {
      errors.push(msg.text());
    }
  });
  page.on("pageerror", error => {
    errors.push("PAGE ERROR: " + error.message);
  });
  
  console.log("=== TEST 1: Profile Page Refresh ===");
  await page.goto("http://localhost:5177/#/profile", { waitUntil: "networkidle", timeout: 15000 });
  await page.waitForTimeout(2000);
  console.log("Initial load errors:", JSON.stringify(errors));
  
  for (let i = 1; i <= 10; i++) {
    const errCount = errors.length;
    await page.reload({ waitUntil: "networkidle", timeout: 15000 });
    await page.waitForTimeout(1500);
    const newErrors = errors.slice(errCount);
    console.log("Refresh " + i + ": " + (newErrors.length > 0 ? "ERRORS: " + JSON.stringify(newErrors) : "OK"));
  }
  
  console.log("\n=== TEST 2: Login Page ===");
  await page.goto("http://localhost:5177/#/login", { waitUntil: "networkidle", timeout: 15000 });
  await page.waitForTimeout(1000);
  
  const html = await page.content();
  const hasEmailInput = html.includes("type=\"email\"") || html.includes("name=\"email\"");
  const hasPasswordInput = html.includes("type=\"password\"");
  console.log("Has email input:", hasEmailInput);
  console.log("Has password input:", hasPasswordInput);
  
  if (hasEmailInput && hasPasswordInput) {
    await page.fill("input[type=\"email\"], input[name=\"email\"]", "test@example.com");
    await page.fill("input[type=\"password\"]", "TestPassword123!");
    await page.click("button[type=\"submit\"]");
    await page.waitForTimeout(3000);
    console.log("URL after login:", page.url());
  }
  
  await browser.close();
  console.log("\n=== FINAL ERROR SUMMARY ===");
  console.log("Total errors:", errors.length);
  if (errors.length > 0) {
    console.log("Errors:", JSON.stringify(errors, null, 2));
  } else {
    console.log("NO ERRORS DETECTED!");
  }
})();
