const puppeteer = require('puppeteer');
const path = require('path');

const BASE_URL = 'http://localhost:3000';
const OUTPUT_DIR = path.join(__dirname, '..', 'screenshots');

const pages = [
  { name: 'dashboard', path: '/', waitFor: 'Total Scans' },
  { name: 'scan', path: '/scan', waitFor: 'Scan Contract' },
  { name: 'exploits', path: '/exploits', waitFor: 'Generated Exploits' },
  { name: 'protocols', path: '/protocols', waitFor: 'DeFi Protocols' },
  { name: 'vulnerabilities', path: '/vulnerabilities', waitFor: 'Vulnerability Database' },
  { name: 'history', path: '/history', waitFor: 'Scan History' },
];

(async () => {
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  for (const p of pages) {
    console.log(`Capturing: ${p.name} (${BASE_URL}${p.path})`);
    try {
      await page.goto(`${BASE_URL}${p.path}`, { waitUntil: 'networkidle0', timeout: 15000 });
      await page.waitForFunction(
        (text) => document.body.innerText.includes(text),
        { timeout: 5000 },
        p.waitFor
      );
      await new Promise(r => setTimeout(r, 1000)); // extra settle time

      const filePath = path.join(OUTPUT_DIR, `${p.name}.png`);
      await page.screenshot({ path: filePath, fullPage: true });
      console.log(`  Saved: ${filePath}`);
    } catch (err) {
      console.error(`  ERROR on ${p.name}: ${err.message}`);
    }
  }

  await browser.close();
  console.log('\nDone! All screenshots saved to /screenshots/');
})();
