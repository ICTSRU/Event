#!/usr/bin/env node
/**
 * After a deployment: call the visitors' web app (?action=version) until it reports the new version (v5.4).
 * The first call of a new version also writes the row in the Google Sheet's «Releases» tab.
 * env: PUBLIC_DEPLOYMENT_ID, VERSION, MOCK=1 for a local dry run.
 */
'use strict';
const fs = require('fs');
const fetchFn = process.env.MOCK ? require('./mock-google.js').fetch : fetch;
const id = String(process.env.PUBLIC_DEPLOYMENT_ID || '').trim(), want = String(process.env.VERSION || '').trim();
const url = 'https://script.google.com/macros/s/' + id + '/exec?action=version&t=' + Date.now();
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  let last = '';
  for (let i = 1; i <= 8; i++) {
    try {
      const r = await fetchFn(url, { redirect: 'follow' });
      const t = await r.text();
      let j = null; try { j = JSON.parse(t); } catch (e) { last = 'not JSON (' + t.slice(0, 80).replace(/\s+/g, ' ') + '…)'; }
      if (j && !j.version) last = 'answer without a version: ' + t.slice(0, 120) + (/Unknown action/.test(t) ? ' — the deployed Code.gs is older than v5.4' : '');
      j = j || {};
      if (j.version) {
        last = 'server reports v' + j.version;
        if (j.version === want) {
          const msg = '✅ Live check: visitors link serves v' + j.version + (j.recorded ? ' · release row added to the «Releases» sheet' : ' · release already recorded');
          console.log(msg);
          if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, '- **' + msg + '**\n');
          return;
        }
      }
    } catch (e) { last = String(e.message || e); }
    console.log('attempt ' + i + ': ' + last + ' — waiting…');
    await sleep(process.env.MOCK ? 10 : 15000);
  }
  console.error('::error::Live check failed: expected v' + want + ', ' + last +
    '. If it says "not JSON", deployment A is not set to "Anyone".');
  process.exit(1);
})();
