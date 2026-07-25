const { chromium } = require('playwright');

let passCount = 0, failCount = 0;

function ok(cond, msg) {
  if (cond) { passCount++; console.log('  \u2705 ' + msg); }
  else      { failCount++; console.log('  \u274C ' + msg); }
}

(async () => {
  console.log('\u{1F680} Mandelbrot Explorer Playwright Tests\n');

  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 800, height: 600 } });

  // Capture console errors
  page.on('console', msg => {
    if (msg.type() === 'error') console.log('  \u26A0 CONSOLE ERROR:', msg.text());
  });
  page.on('pageerror', err => console.log('  \u26A0 PAGE ERROR:', err.message));

  // Navigate
  await page.goto('http://localhost:8765', { waitUntil: 'networkidle', timeout: 15000 });
  console.log('  \u{1F4C4} Page loaded\n');

  // 1. Check page title
  const title = await page.title();
  ok(title === 'Mandelbrot Explorer', 'Title: "' + title + '"');

  // 2. Check canvas exists
  const canvas = await page.$('#canvas');
  ok(!!canvas, 'Canvas element exists');
  const canvasSize = await canvas.boundingBox();
  ok(canvasSize.width > 100 && canvasSize.height > 100, 'Canvas size: ' + canvasSize.width + 'x' + canvasSize.height);

  // 3. Check header elements
  const heading = await page.textContent('h1');
  ok(heading.includes('Mandelbrot'), 'Heading: "' + heading + '"');

  // 4. Check controls exist
  const resetBtn = await page.$('#btn-reset');
  ok(!!resetBtn, 'Reset button exists');

  const paletteSelect = await page.$('#palette-select');
  ok(!!paletteSelect, 'Palette selector exists');

  const statusEl = await page.$('#status');
  ok(!!statusEl, 'Status bar exists');

  // 5. Check palette options
  const options = await page.$$eval('#palette-select option', els => els.map(e => e.value));
  ok(options.includes('rainbow'), 'Rainbow palette available');
  ok(options.includes('fire'), 'Fire palette available');
  ok(options.includes('ice'), 'Ice palette available');
  ok(options.includes('neon'), 'Neon palette available');
  ok(options.includes('gray'), 'Grayscale palette available');

  // 6. Check status shows initial values
  let statusText = await page.textContent('#status');
  ok(statusText.includes('Zoom'), 'Status shows zoom info: "' + statusText + '"');

  // 7. Check app is rendering (pixels on canvas)
  await page.waitForTimeout(500);
  const pixelData = await page.evaluate(() => {
    const c = document.getElementById('canvas');
    const ctx = c.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const samples = [];
    for (let y = 0; y < c.height; y += Math.floor(c.height / 5)) {
      for (let x = 0; x < c.width; x += Math.floor(c.width / 5)) {
        const p = ctx.getImageData(x, y, 1, 1).data;
        samples.push([p[0], p[1], p[2]]);
      }
    }
    return samples;
  });
  const nonBlack = pixelData.filter(p => p[0] > 5 || p[1] > 5 || p[2] > 5).length;
  ok(nonBlack > 5, 'Canvas has rendered content (' + nonBlack + '/' + pixelData.length + ' non-black samples)');

  // 8. Check state API is exposed
  const state = await page.evaluate(() => window.__app.getState());
  ok(!!state, 'window.__app.getState() exists');
  ok(state.zoom === 1, 'Initial zoom = ' + state.zoom);
  ok(typeof state.centerX === 'number', 'centerX = ' + state.centerX);

  // 9. Test palette change
  await page.selectOption('#palette-select', 'fire');
  await page.waitForTimeout(300);
  const stateAfterPalette = await page.evaluate(() => window.__app.getState());
  ok(stateAfterPalette.palette === 'fire', 'Palette changed to: ' + stateAfterPalette.palette);

  // 10. Test reset button
  // First zoom in by clicking the canvas
  const box = await canvas.boundingBox();
  await page.click('#canvas', { position: { x: box.width / 2, y: box.height / 2 } });
  await page.waitForTimeout(500);
  const stateAfterZoom = await page.evaluate(() => window.__app.getState());
  ok(stateAfterZoom.zoom > 1, 'Zoomed in: ' + stateAfterZoom.zoom.toFixed(2) + 'x');

  // Now click reset
  await page.click('#btn-reset');
  await page.waitForTimeout(500);
  const stateAfterReset = await page.evaluate(() => window.__app.getState());
  ok(stateAfterReset.zoom === 1, 'Reset zoom: ' + stateAfterReset.zoom + 'x');

  // 11. Take screenshot
  await page.screenshot({ path: '/tmp/daily-app/screenshot.png', fullPage: true });
  console.log('  \u{1F4F8} Screenshot saved\n');

  // Summary
  console.log('\n\u{1F4CA} Results: ' + passCount + ' passed, ' + failCount + ' failed');
  await browser.close();
  process.exit(failCount > 0 ? 1 : 0);
})().catch(err => {
  console.error('Test failed with error:', err.message);
  process.exit(1);
});
