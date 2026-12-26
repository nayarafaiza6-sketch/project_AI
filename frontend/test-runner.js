import puppeteer from 'puppeteer-core';
import { spawn } from 'child_process';
import http from 'http';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 5203;
const BASE_URL = `http://127.0.0.1:${PORT}`;

// Helper to wait for server port to be ready
function waitForServer(port, timeout = 10000) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    const check = () => {
      const req = http.get(`http://127.0.0.1:${port}/`, (res) => {
        resolve();
      });
      req.on('error', () => {
        if (Date.now() - start > timeout) {
          reject(new Error(`Server failed to start on port ${port} within ${timeout}ms`));
        } else {
          setTimeout(check, 300);
        }
      });
    };
    check();
  });
}

// Reliable DOM text clicker
async function clickByText(page, selector, text) {
  return await page.evaluate((sel, txt) => {
    const elements = Array.from(document.querySelectorAll(sel));
    const target = elements.find(el => el.textContent.includes(txt));
    if (target) {
      target.click();
      return true;
    }
    return false;
  }, selector, text);
}

async function runTestSuite() {
  console.log('--- STARTING HAIRAI FRONTEND QA AUTOMATED TEST SUITE ---');

  // 1. Start Vite preview server
  console.log('1. Starting Vite preview server on port ' + PORT + '...');
  const serverProcess = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--host', '127.0.0.1', '--strictPort'], {
    cwd: './frontend',
    shell: true,
    stdio: 'pipe'
  });

  serverProcess.stdout.on('data', (d) => process.stdout.write(`[Vite Preview] ${d}`));
  serverProcess.stderr.on('data', (d) => process.stderr.write(`[Vite Preview ERR] ${d}`));

  try {
    await waitForServer(PORT, 12000);
    console.log('Vite preview server is ready at ' + BASE_URL);

    // 2. Launch Puppeteer connected to installed Chrome
    console.log('2. Launching Chrome at: ' + CHROME_PATH);
    const browser = await puppeteer.launch({
      executablePath: CHROME_PATH,
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
    });

    const page = await browser.newPage();
    await page.setViewport({ width: 1440, height: 900 });

    const results = {
      routes: [],
      interactions: [],
      responsive: [],
      consoleErrors: [],
      requestFailures: [],
    };

    // Monitor console errors and failed requests
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        const text = msg.text();
        if (!text.includes('favicon.ico')) {
          results.consoleErrors.push({ url: page.url(), message: text });
          console.warn(`[BROWSER CONSOLE ERROR] ${text} on ${page.url()}`);
        }
      }
    });

    page.on('pageerror', (err) => {
      results.consoleErrors.push({ url: page.url(), message: err.message });
      console.error(`[PAGE CRASH/ERROR] ${err.message}`);
    });

    page.on('requestfailed', (req) => {
      const url = req.url();
      if (!url.includes('favicon.ico')) {
        results.requestFailures.push({ url, failure: req.failure()?.errorText });
        console.warn(`[REQUEST FAILED] ${url}: ${req.failure()?.errorText}`);
      }
    });

    // ==========================================
    // SECTION A: ROUTE TESTING & DIRECT URL ACCESS
    // ==========================================
    console.log('\n--- SECTION A: TESTING ALL 9 ROUTES ---');
    const routesToTest = [
      { path: '/', name: 'LandingPage' },
      { path: '/beranda', name: 'HomePage' },
      { path: '/analysis', name: 'AnalysisPage' },
      { path: '/result', name: 'ResultPage' },
      { path: '/chat', name: 'ChatPage' },
      { path: '/chat/summary', name: 'ChatSummaryPage' },
      { path: '/styles', name: 'CatalogPage' },
      { path: '/styles/textured-crop', name: 'StyleDetailPage (Valid)' },
      { path: '/styles/non-existent-haircut', name: 'StyleDetailPage (Invalid Slug)' },
      { path: '/faq', name: 'FaqPage' },
    ];

    for (const r of routesToTest) {
      const targetUrl = `${BASE_URL}${r.path}`;
      const response = await page.goto(targetUrl, { waitUntil: 'networkidle0', timeout: 10000 });
      const status = response ? response.status() : 0;
      const htmlContent = await page.content();
      const hasRootContent = await page.evaluate(() => {
        const root = document.getElementById('root');
        return root && root.children.length > 0 && root.innerText.trim().length > 20;
      });

      // Reload test to ensure direct routing / refresh works
      await page.reload({ waitUntil: 'networkidle0' });
      const reloadedOk = await page.evaluate(() => {
        const root = document.getElementById('root');
        return root && root.innerText.trim().length > 20;
      });

      const passed = status === 200 && hasRootContent && reloadedOk;
      console.log(`Route [${r.path}] (${r.name}): ${passed ? 'PASS' : 'FAIL'} (HTTP ${status})`);

      results.routes.push({
        route: r.path,
        name: r.name,
        status: passed ? 'PASS' : 'FAIL',
        note: `HTTP ${status}, Content length: ${htmlContent.length}, Reload verified: ${reloadedOk}`
      });
    }

    // ==========================================
    // SECTION B: INTERACTION TESTING
    // ==========================================
    console.log('\n--- SECTION B: INTERACTION TESTING ---');

    // Test 1: Landing Page Demo Modal
    await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle0' });
    const clickedDemo = await clickByText(page, 'button', 'Lihat Contoh Hasil');
    await new Promise(r => setTimeout(r, 400));
    const modalOpened = await page.evaluate(() => {
      return document.body.innerText.includes('Simulasi Hasil Analisis');
    });

    const clickedClose = await clickByText(page, 'button', 'Tutup');
    await new Promise(r => setTimeout(r, 400));
    const modalClosed = await page.evaluate(() => {
      return !document.body.innerText.includes('Simulasi Hasil Analisis');
    });

    results.interactions.push({
      component: 'Landing Page Demo Modal (Open/Close)',
      status: clickedDemo && modalOpened && clickedClose && modalClosed ? 'PASS' : 'FAIL',
      note: `Button clicked: ${clickedDemo}, Modal opened: ${modalOpened}, Close clicked: ${clickedClose}, Modal closed: ${modalClosed}`
    });
    console.log(`Demo Modal test: ${modalOpened && modalClosed ? 'PASS' : 'FAIL'}`);

    // Test 2: Analysis Page - Empty Validation & Process to Result
    await page.goto(`${BASE_URL}/analysis`, { waitUntil: 'networkidle0' });
    const clickedReset = await clickByText(page, 'button', 'Ganti / Hapus Foto');
    await new Promise(r => setTimeout(r, 300));
    
    // Check if start button is disabled when empty
    const isStartDisabledWithoutPhoto = await page.evaluate(() => {
      const btn = document.querySelector('#btn-start-analysis');
      return btn ? btn.disabled === true : false;
    });

    // Reload page to restore demo sample photo
    await page.goto(`${BASE_URL}/analysis`, { waitUntil: 'networkidle0' });
    const startClicked = await clickByText(page, 'button', 'Mulai Analisis Bentuk Wajah');
    
    // Wait for progress animation (about 800ms) and redirect
    let analysisNavigated = false;
    for (let i = 0; i < 20; i++) {
      await new Promise(r => setTimeout(r, 200));
      if (page.url().includes('/result')) {
        analysisNavigated = true;
        break;
      }
    }

    results.interactions.push({
      component: 'Analysis Page (Validation, Progress Animation, & Result Redirect)',
      status: isStartDisabledWithoutPhoto && startClicked && analysisNavigated ? 'PASS' : 'FAIL',
      note: `Disabled when empty: ${isStartDisabledWithoutPhoto}, Start clicked: ${startClicked}, Navigated to /result: ${analysisNavigated}`
    });
    console.log(`Analysis Pipeline test: ${isStartDisabledWithoutPhoto && analysisNavigated ? 'PASS' : 'FAIL'}`);

    // Test 3: Result Page Elements
    await page.goto(`${BASE_URL}/result`, { waitUntil: 'networkidle0' });
    const resultCheck = await page.evaluate(() => {
      const text = document.body.innerText;
      const hasShape = text.includes('Bentuk Wajah: Oval');
      const hasMetrics = text.includes('1.45') && text.includes('122°');
      const hasPicks = text.includes('Rekomendasi Gaya Rambut Terpilih');
      const hasDisclaimer = text.includes('bukan diagnosa medis biometrik');
      return hasShape && hasMetrics && hasPicks && hasDisclaimer;
    });
    results.interactions.push({
      component: 'Result Page (Topology Diagnostic, Metrics, & Recommendations)',
      status: resultCheck ? 'PASS' : 'FAIL',
      note: `Topology & recommendations verified: ${resultCheck}`
    });
    console.log(`Result Page test: ${resultCheck ? 'PASS' : 'FAIL'}`);

    // Test 4: Chat Page - Category Gate & Message Exchange
    await page.goto(`${BASE_URL}/chat`, { waitUntil: 'networkidle0' });
    // Clear localStorage to test Category Selection Modal fresh
    await page.evaluate(() => localStorage.removeItem('hairai_chat_session'));
    await page.reload({ waitUntil: 'networkidle0' });

    // Category modal should be visible
    const modalVisible = await page.evaluate(() => {
      return document.body.innerText.includes('Pilih Kategori Rekomendasi');
    });

    // Click "Pilih Gaya Pria"
    const clickedMaleCategory = await clickByText(page, 'h4', 'Kategori Pria (Male)');
    await new Promise(r => setTimeout(r, 600));

    // Modal should now be closed and active chat with male category
    const categoryApplied = await page.evaluate(() => {
      const text = document.body.innerText;
      return text.includes('Kategori Pria') && !text.includes('Pilih Kategori Rekomendasi');
    });

    // Test typing and sending message
    const chatInput = await page.$('input[placeholder*="Tanyakan rekomendasi"]');
    let messageReceived = false;
    if (chatInput) {
      await chatInput.type('Berapa nomor clipper untuk mid fade?');
      await page.keyboard.press('Enter');
      
      // Wait for assistant reply (simulated delay ~800ms)
      for (let i = 0; i < 20; i++) {
        await new Promise(r => setTimeout(r, 200));
        const hasText = await page.evaluate(() => {
          return document.body.innerText.includes('Berapa nomor clipper untuk mid fade?') &&
                 document.body.innerText.includes('Terima kasih atas pertanyaannya');
        });
        if (hasText) {
          messageReceived = true;
          break;
        }
      }
    }

    // Test clicking suggestion pill
    const clickedPill = await clickByText(page, 'button', 'Rekomendasi gaya low maintenance');
    let pillReceived = false;
    if (clickedPill) {
      for (let i = 0; i < 20; i++) {
        await new Promise(r => setTimeout(r, 200));
        const hasPillText = await page.evaluate(() => {
          return document.body.innerText.includes('Rekomendasi gaya low maintenance');
        });
        if (hasPillText) {
          pillReceived = true;
          break;
        }
      }
    }

    // Test Category Switch (Requirement #6: Start new session to switch category)
    const clickedSwitchCategory = await clickByText(page, 'button', 'Ganti Kategori');
    await new Promise(r => setTimeout(r, 400));
    const switchModalReopened = await page.evaluate(() => {
      return document.body.innerText.includes('Pilih Kategori Rekomendasi');
    });

    // Select Female Category
    const clickedFemaleCategory = await clickByText(page, 'h4', 'Kategori Wanita (Female)');
    await new Promise(r => setTimeout(r, 600));
    const femaleCategoryApplied = await page.evaluate(() => {
      return document.body.innerText.includes('Kategori Wanita');
    });

    results.interactions.push({
      component: 'Chat Page (Category Gate, Enter Send, Suggestions, & Category Switch)',
      status: modalVisible && categoryApplied && messageReceived && switchModalReopened && femaleCategoryApplied ? 'PASS' : 'FAIL',
      note: `Modal visible: ${modalVisible}, Male applied: ${categoryApplied}, Sent/Received: ${messageReceived}, Pill: ${pillSent(pillReceived)}, Switch modal: ${switchModalReopened}, Female applied: ${femaleCategoryApplied}`
    });
    console.log(`Chat Page test: ${modalVisible && categoryApplied && messageReceived && femaleCategoryApplied ? 'PASS' : 'FAIL'}`);

    function pillSent(val) { return val ? 'OK' : 'Skipped'; }

    // Test 5: Catalog Page - Search, Filters, Reset
    await page.goto(`${BASE_URL}/styles`, { waitUntil: 'networkidle0' });
    const searchInput = await page.$('input[placeholder*="Cari gaya rambut"]');
    let searchWorking = false;
    let emptyStateWorking = false;
    let resetWorking = false;

    if (searchInput) {
      await searchInput.type('Crop');
      await new Promise(r => setTimeout(r, 300));
      searchWorking = await page.evaluate(() => {
        const text = document.body.innerText;
        return text.includes('Textured Crop') && !text.includes('Two Block Cut');
      });

      // Search non-existent
      await searchInput.click({ clickCount: 3 });
      await searchInput.type('nonexistentxyz999');
      await new Promise(r => setTimeout(r, 300));
      emptyStateWorking = await page.evaluate(() => {
        return document.body.innerText.includes('Tidak Ada Gaya yang Sesuai');
      });

      // Click Reset
      const clickedResetBtn = await clickByText(page, 'button', 'Reset Filter');
      await new Promise(r => setTimeout(r, 300));
      resetWorking = await page.evaluate(() => {
        return document.body.innerText.includes('Textured Crop') && document.body.innerText.includes('Two Block Cut');
      });
    }

    results.interactions.push({
      component: 'Catalog Page (Search Filtering, Empty State, & Reset)',
      status: searchWorking && emptyStateWorking && resetWorking ? 'PASS' : 'FAIL',
      note: `Search filter: ${searchWorking}, Empty state: ${emptyStateWorking}, Reset filter: ${resetWorking}`
    });
    console.log(`Catalog Filter test: ${searchWorking && emptyStateWorking && resetWorking ? 'PASS' : 'FAIL'}`);

    // Test 6: Style Detail Page Multi-Angle & Barber Card
    await page.goto(`${BASE_URL}/styles/textured-crop`, { waitUntil: 'networkidle0' });
    const detailCheck = await page.evaluate(() => {
      const text = document.body.innerText;
      const hasTitle = text.includes('Textured Crop');
      const hasBarber = text.includes('Panduan Teknis Barber') || text.includes('Mid Fade');
      const hasAngles = text.includes('Galeri Tampilan Multi-Sudut');
      return hasTitle && hasBarber && hasAngles;
    });

    // Test multi-angle angle click
    const angleBtnClicked = await clickByText(page, 'button', 'Samping 45°');
    await new Promise(r => setTimeout(r, 300));

    // Test invalid slug route
    await page.goto(`${BASE_URL}/styles/unknown-haircut-invalid-slug`, { waitUntil: 'networkidle0' });
    const invalidSlugHandled = await page.evaluate(() => {
      return document.body.innerText.includes('Gaya Rambut Tidak Ditemukan') &&
             document.body.innerText.includes('Kembali ke Katalog Gaya');
    });

    results.interactions.push({
      component: 'Style Detail Page (Barber Specs, Multi-Angle Gallery, & Invalid Slug Handling)',
      status: detailCheck && invalidSlugHandled ? 'PASS' : 'FAIL',
      note: `Detail parsed: ${detailCheck}, Angle clicked: ${angleBtnClicked}, Invalid slug handled: ${invalidSlugHandled}`
    });
    console.log(`Style Detail test: ${detailCheck && invalidSlugHandled ? 'PASS' : 'FAIL'}`);

    // Test 7: FAQ Page Accordion & Filter
    await page.goto(`${BASE_URL}/faq`, { waitUntil: 'networkidle0' });
    // First accordion item is open by default. Test clicking it to collapse, and clicking second to open
    const accordionButtons = await page.$$('button[aria-expanded]');
    let accordionToggled = false;
    if (accordionButtons.length >= 2) {
      await accordionButtons[1].click();
      await new Promise(r => setTimeout(r, 300));
      accordionToggled = await page.evaluate(() => {
        const btns = document.querySelectorAll('button[aria-expanded]');
        return btns[1].getAttribute('aria-expanded') === 'true';
      });
    }

    results.interactions.push({
      component: 'FAQ Accordion Interaction',
      status: accordionToggled ? 'PASS' : 'FAIL',
      note: `Accordion expanded on click: ${accordionToggled}`
    });
    console.log(`FAQ Accordion test: ${accordionToggled ? 'PASS' : 'FAIL'}`);

    // ==========================================
    // SECTION C: RESPONSIVE VIEWPORT TESTING
    // ==========================================
    console.log('\n--- SECTION C: RESPONSIVE VIEWPORT TESTING ---');
    const viewportsToTest = [
      { name: 'Desktop (1440px)', width: 1440, height: 900 },
      { name: 'Laptop (1280px)', width: 1280, height: 800 },
      { name: 'Tablet (768px)', width: 768, height: 1024 },
      { name: 'Mobile (390px)', width: 390, height: 844 },
      { name: 'Small Mobile (360px)', width: 360, height: 740 },
    ];

    for (const vp of viewportsToTest) {
      await page.setViewport({ width: vp.width, height: vp.height });
      await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle0' });

      // Check horizontal overflow
      const overflow = await page.evaluate(() => {
        return document.documentElement.scrollWidth > window.innerWidth;
      });

      // On mobile (width <= 768), test mobile hamburger drawer
      let mobileMenuOk = true;
      if (vp.width <= 768) {
        const menuBtn = await page.$('button[aria-label="Toggle navigation menu"]');
        if (menuBtn) {
          await menuBtn.click();
          await new Promise(r => setTimeout(r, 300));
          const drawerOpen = await page.evaluate(() => {
            return document.querySelector('header')?.innerText.includes('Mulai Analisis Wajah');
          });
          await menuBtn.click();
          await new Promise(r => setTimeout(r, 300));
          mobileMenuOk = drawerOpen;
        }
      }

      const passed = !overflow && mobileMenuOk;
      console.log(`Viewport [${vp.name}]: ${passed ? 'PASS' : 'FAIL'} (Overflow: ${overflow}, Menu: ${mobileMenuOk})`);

      results.responsive.push({
        viewport: vp.name,
        width: vp.width,
        height: vp.height,
        status: passed ? 'PASS' : 'FAIL',
        note: `No Horizontal Overflow: ${!overflow}, Mobile Drawer: ${mobileMenuOk}`
      });
    }

    await browser.close();

    console.log('\n--- TEST SUITE EXECUTION SUMMARY ---');
    console.log(`Routes Tested: ${results.routes.length} (Passed: ${results.routes.filter(r => r.status === 'PASS').length})`);
    console.log(`Interactions Tested: ${results.interactions.length} (Passed: ${results.interactions.filter(i => i.status === 'PASS').length})`);
    console.log(`Viewports Tested: ${results.responsive.length} (Passed: ${results.responsive.filter(v => v.status === 'PASS').length})`);
    console.log(`Console Errors: ${results.consoleErrors.length}`);
    console.log(`Failed Requests: ${results.requestFailures.length}`);

    // Output JSON for QA Report generation
    console.log('\n--- QA_RESULTS_JSON_START ---');
    console.log(JSON.stringify(results, null, 2));
    console.log('--- QA_RESULTS_JSON_END ---');

  } finally {
    console.log('\nStopping Vite preview server...');
    try {
      if (serverProcess.pid) {
        spawn('taskkill', ['/pid', String(serverProcess.pid), '/T', '/F']);
      }
    } catch (e) {
      serverProcess.kill();
    }
  }
}

runTestSuite().catch((err) => {
  console.error('Fatal error running test suite:', err);
  process.exit(1);
});
