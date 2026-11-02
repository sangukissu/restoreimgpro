import http from 'http';
import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';

const PORT = 4567;
const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";

// Create the HTML content for empirical stress testing
const testHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Empirical Card Baseline & Overflow Test Harness</title>
  <style>
    :root {
      --surface: #ffffff;
      --surface-2: #f6f6f6;
      --border: rgba(38, 38, 38, 0.12);
      --ink: #171717;
      --ink-5: #737373;
      --ink-6: #a3a3a3;
      --primary: #305dde;
    }
    body {
      margin: 0;
      padding: 40px;
      background: #fbfbfb;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    }
    .grid-container {
      display: grid;
      grid-template-columns: repeat(6, 280px);
      gap: 20px;
      align-items: start;
      margin-bottom: 50px;
    }

    /* OA PREMIUM CARD CONTAINER */
    .oa-card-container {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 28px;
      padding: 4px; /* Strict p-1 frame */
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
      position: relative;
      box-sizing: border-box;
      width: 100%;
    }
    .oa-card-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 6px 8px 8px 14px;
      height: 24px;
      box-sizing: content-box;
    }
    .oa-card-title {
      font-size: 13.5px;
      font-weight: 500;
      color: var(--ink);
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .oa-see-all-pill {
      font-size: 11.5px;
      font-weight: 500;
      color: var(--ink-5);
      padding: 2px 8px;
      border-radius: 9999px;
      background: var(--surface-2);
      border: 1px solid var(--border);
    }
    .oa-card-inset {
      background: var(--surface-2);
      border: 1px solid var(--border);
      border-radius: 20px;
      height: 176px; /* Strict fixed h-44 */
      position: relative;
      overflow: hidden;
      box-sizing: border-box;
    }
    .oa-card-scroll-viewport {
      height: 100%;
      overflow-y: auto;
      padding: 8px 0;
      box-sizing: border-box;
      scrollbar-width: none;
    }
    .oa-card-scroll-viewport::-webkit-scrollbar {
      display: none;
    }
    .oa-card-row {
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 14px;
      font-size: 13.5px;
      color: var(--ink);
      box-sizing: border-box;
    }
    .oa-row-value {
      font-family: monospace;
      font-size: 12px;
      color: var(--ink-5);
      font-variant-numeric: tabular-nums;
    }
    .oa-bobbing-chevron {
      position: absolute;
      bottom: 8px;
      right: 12px;
      width: 24px;
      height: 24px;
      border-radius: 9999px;
      background: rgba(255, 255, 255, 0.95);
      border: 1px solid var(--border);
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--ink-5);
      pointer-events: none;
      animation: bobbingAnimation 1.4s ease-in-out infinite;
      transition: opacity 0.18s ease, transform 0.18s ease;
    }
    .oa-bobbing-chevron.dismissed {
      opacity: 0;
      transform: scale(0.7);
    }
    @keyframes bobbingAnimation {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(2.5px); }
    }

    /* Legacy unconstrained cards for comparison */
    .legacy-grid {
      display: grid;
      grid-template-columns: repeat(3, 280px);
      gap: 20px;
      align-items: start;
    }
    .legacy-card {
      background: white;
      border-radius: 24px;
      padding: 20px;
      border: 1px solid #e0e0e0;
    }
  </style>
</head>
<body>
  <h2>Empirical Test Grid: 6 OA Cards with Item Counts: 0, 1, 3, 5, 8, 25</h2>
  <div class="grid-container" id="oaGrid"></div>

  <h2>Legacy Unconstrained Cards (Control Group): Item Counts 1, 3, 8</h2>
  <div class="legacy-grid" id="legacyGrid"></div>

  <div id="tabularTestArea" style="margin-top: 30px;">
    <span id="tab1" style="font-family: monospace; font-variant-numeric: tabular-nums; font-size: 24px;">11111111</span>
    <span id="tab8" style="font-family: monospace; font-variant-numeric: tabular-nums; font-size: 24px;">88888888</span>
    <span id="prop1" style="font-family: sans-serif; font-size: 24px;">11111111</span>
    <span id="prop8" style="font-family: sans-serif; font-size: 24px;">88888888</span>
  </div>

  <script>
    function createOaCard(itemCount, id) {
      const card = document.createElement('div');
      card.className = 'oa-card-container';
      card.id = id;

      let rowsHtml = '';
      for (let i = 1; i <= itemCount; i++) {
        rowsHtml += \`
          <div class="oa-card-row">
            <span>Restoration #\${i}</span>
            <span class="oa-row-value">\${i}m ago</span>
          </div>
        \`;
      }

      card.innerHTML = \`
        <div class="oa-card-header">
          <div class="oa-card-title">Recent (\${itemCount})</div>
          <div class="oa-see-all-pill">See all ›</div>
        </div>
        <div class="oa-card-inset">
          <div class="oa-card-scroll-viewport" id="\${id}-viewport">
            \${rowsHtml}
          </div>
          <div class="oa-bobbing-chevron" id="\${id}-chevron">▼</div>
        </div>
      \`;
      return card;
    }

    function createLegacyCard(itemCount, id) {
      const card = document.createElement('div');
      card.className = 'legacy-card';
      card.id = id;
      let rowsHtml = '';
      for (let i = 1; i <= itemCount; i++) {
        rowsHtml += \`<div>Item \${i} - detail info</div>\`;
      }
      card.innerHTML = \`
        <h4>Legacy (\${itemCount})</h4>
        <div>\${rowsHtml}</div>
      \`;
      return card;
    }

    // Build the grids
    const oaGrid = document.getElementById('oaGrid');
    const counts = [0, 1, 3, 5, 8, 25];
    counts.forEach(c => {
      oaGrid.appendChild(createOaCard(c, 'oa-card-' + c));
    });

    const legacyGrid = document.getElementById('legacyGrid');
    [1, 3, 8].forEach(c => {
      legacyGrid.appendChild(createLegacyCard(c, 'legacy-card-' + c));
    });

    // Run tests
    window.onload = function() {
      const results = {
        baselineLock: {},
        overflowIndicator: {},
        tabularNumbers: {},
        fontWeights: {}
      };

      // 1. Multi-column baseline lock test
      const oaMeasurements = counts.map(c => {
        const card = document.getElementById('oa-card-' + c);
        const inset = card.querySelector('.oa-card-inset');
        const cardRect = card.getBoundingClientRect();
        const insetRect = inset.getBoundingClientRect();
        return {
          itemCount: c,
          cardHeight: cardRect.height,
          cardBottom: cardRect.bottom,
          insetHeight: insetRect.height,
          insetBottom: insetRect.bottom
        };
      });

      // Check if all card heights and inset heights are identical
      const firstHeight = oaMeasurements[0].cardHeight;
      const allCardsSameHeight = oaMeasurements.every(m => Math.abs(m.cardHeight - firstHeight) < 0.5);
      const allInsets176 = oaMeasurements.every(m => Math.abs(m.insetHeight - 176) < 0.5);
      const firstBottom = oaMeasurements[0].cardBottom;
      const allBaselinesAligned = oaMeasurements.every(m => Math.abs(m.cardBottom - firstBottom) < 0.5);

      // Legacy comparison
      const legacyMeasurements = [1, 3, 8].map(c => {
        const card = document.getElementById('legacy-card-' + c);
        return {
          itemCount: c,
          height: card.getBoundingClientRect().height
        };
      });
      const legacyBroken = legacyMeasurements[0].height !== legacyMeasurements[2].height;

      results.baselineLock = {
        oaMeasurements,
        allCardsSameHeight,
        allInsets176,
        allBaselinesAligned,
        legacyMeasurements,
        legacyBroken
      };

      // 2. Overflow Indicator Behavior Test
      // Test scroll detection logic:
      // A) Does chevron show initially on 0, 1, 5, 8 items?
      // Notice: In naive implementations, chevron is rendered statically in DOM without overflow check!
      counts.forEach(c => {
        const viewport = document.getElementById('oa-card-' + c + '-viewport');
        const chevron = document.getElementById('oa-card-' + c + '-chevron');
        const overflows = viewport.scrollHeight > viewport.clientHeight;
        
        // Simulating the scroll listener function from preview-showcase.html:
        const atBottom = viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight <= 6;
        
        results.overflowIndicator['card_' + c] = {
          scrollHeight: viewport.scrollHeight,
          clientHeight: viewport.clientHeight,
          overflows: overflows,
          atBottomConditionOnLoad: atBottom
        };
      });

      // B) Scroll Card 8 to bottom: test dismissal
      const v8 = document.getElementById('oa-card-8-viewport');
      const c8 = document.getElementById('oa-card-8-chevron');
      v8.scrollTop = v8.scrollHeight; // Scroll to bottom
      const atBottomAfterScroll = v8.scrollHeight - v8.scrollTop - v8.clientHeight <= 6;
      if (atBottomAfterScroll) {
        c8.classList.add('dismissed');
      }
      const chevronOpacityAfterScroll = window.getComputedStyle(c8).opacity;

      results.overflowIndicator.scrollDismissal = {
        scrollMax: v8.scrollHeight - v8.clientHeight,
        atBottomAfterScroll,
        chevronDismissedClass: c8.classList.contains('dismissed'),
        chevronOpacity: chevronOpacityAfterScroll
      };

      // C) Animation keyframe verification
      const computedAnim = window.getComputedStyle(c8).animation;
      results.overflowIndicator.animation = {
        animationProperty: computedAnim,
        targetLoop: '1.4s easeInOut',
        targetKeyframes: 'y: [0, 2.5, 0]'
      };

      // 3. Tabular numbers width verification
      const tab1Width = document.getElementById('tab1').getBoundingClientRect().width;
      const tab8Width = document.getElementById('tab8').getBoundingClientRect().width;
      const prop1Width = document.getElementById('prop1').getBoundingClientRect().width;
      const prop8Width = document.getElementById('prop8').getBoundingClientRect().width;

      results.tabularNumbers = {
        tabularDigitsWidthDifference: Math.abs(tab1Width - tab8Width),
        tabularIsStrictlyEqual: Math.abs(tab1Width - tab8Width) < 0.01,
        proportionalWidthDifference: Math.abs(prop1Width - prop8Width)
      };

      // 4. Send results back to Node
      fetch('/results', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(results, null, 2)
      }).catch(err => console.error(err));
    };
  </script>
</body>
</html>`;

// Setup HTTP server
const server = http.createServer((req, res) => {
  if (req.method === 'GET' && req.url === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(testHtml);
  } else if (req.method === 'POST' && req.url === '/results') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ status: 'ok' }));
      
      console.log('=== EMPIRICAL TEST RESULTS RECEIVED FROM HEADLESS CHROME ===\n');
      console.log(body);

      // Save results
      fs.writeFileSync('E:/tutorial/restoreimgpro/.agents/teamwork/challenger_2/empirical_results.json', body);

      setTimeout(() => {
        chromeProc.kill();
        server.close();
        process.exit(0);
      }, 500);
    });
  } else {
    res.writeHead(404);
    res.end();
  }
});

let chromeProc;

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Server listening on http://127.0.0.1:${PORT}`);
  console.log('Launching Headless Chrome...');

  chromeProc = spawn(CHROME_PATH, [
    '--headless=new',
    '--disable-gpu',
    '--no-sandbox',
    `http://127.0.0.1:${PORT}/`
  ]);

  chromeProc.on('error', (err) => {
    console.error('Failed to spawn Chrome:', err);
    server.close();
    process.exit(1);
  });

  // 10 second timeout safety
  setTimeout(() => {
    console.error('Test timed out after 10s');
    if (chromeProc) chromeProc.kill();
    server.close();
    process.exit(1);
  }, 10000);
});
