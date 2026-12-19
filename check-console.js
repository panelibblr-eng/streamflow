const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  
  const failedRequests = [];
  page.on('response', response => {
    if (response.status() >= 400) {
      failedRequests.push({
        url: response.url(),
        status: response.status(),
        statusText: response.statusText()
      });
    }
  });
  
  page.on('console', msg => {
    console.log(`[${msg.type()}] ${msg.text()}`);
  });
  
  page.on('pageerror', error => {
    console.log(`[pageerror] ${error.message}`);
  });
  
  try {
    await page.goto('https://streamflow-sandy-three.vercel.app', { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(5000);
  } catch (e) {
    console.log(`[goto error] ${e.message}`);
  }
  
  console.log('\n=== FAILED REQUESTS ===');
  console.log(JSON.stringify(failedRequests, null, 2));
  
  await browser.close();
})();
