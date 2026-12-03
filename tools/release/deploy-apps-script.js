#!/usr/bin/env node
/**
 * Upload apps-script/ to the Apps Script project and update BOTH web-app deployments (v5.4).
 * Uses the Apps Script API directly (no clasp install), with the OAuth refresh token saved by `clasp login`.
 *
 *   A · visitors  (check-in / evaluation pages)  → manifest webapp.access = ANYONE_ANONYMOUS
 *   B · admin     (console / dashboard, SRU only) → manifest webapp.access = DOMAIN
 * A deployment's access comes from the manifest of the version it runs, so each deployment gets its own version.
 * Deployment IDs stay the same, so no link or printed QR code changes.
 *
 * env: CLASPRC_JSON (content of ~/.clasprc.json, clasp 2.x or 3.x format), SCRIPT_ID,
 *      PUBLIC_DEPLOYMENT_ID, SECURE_DEPLOYMENT_ID, VERSION, RELEASE_SHA, MOCK=1 for a local dry run.
 */
'use strict';
const fs = require('fs');
const path = require('path');

const root = path.resolve(process.argv[2] || '.');
const SRC = path.join(root, 'apps-script');
const env = k => String(process.env[k] || '').trim();
const SCRIPT_ID = env('SCRIPT_ID');
const PUBLIC_ID = env('PUBLIC_DEPLOYMENT_ID');
const SECURE_ID = env('SECURE_DEPLOYMENT_ID');
const VERSION = env('VERSION') || 'manual';
const SHA = env('RELEASE_SHA').slice(0, 7);
const API = 'https://script.googleapis.com/v1/projects/' + SCRIPT_ID;
const fetchFn = env('MOCK') ? require('./mock-google.js').fetch : fetch;
const summary = [];
const log = (...a) => { console.log(...a); summary.push(a.join(' ')); };

function die(msg) { console.error('::error::' + msg); writeSummary('❌ ' + msg); process.exit(1); }
function writeSummary(last) {
  if (!process.env.GITHUB_STEP_SUMMARY) return;
  fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, '### Apps Script deployment · v' + VERSION + '\n\n' +
    summary.map(s => '- ' + s).join('\n') + (last ? '\n- **' + last + '**' : '') + '\n');
}

/* ---------- credentials from .clasprc.json (clasp 2.x or 3.x) ---------- */
function credentials() {
  let j;
  try { j = JSON.parse(env('CLASPRC_JSON')); } catch (e) { die('CLASPRC_JSON secret is missing or not valid JSON'); }
  // clasp's own public OAuth client — used when the file does not carry client settings (clasp 2.x global login)
  const CLASP_ID = '1072944905499-vm2v2i5dvn0a0d2o4ca36i1vge8cvbn0.apps.googleusercontent.com';
  const CLASP_SECRET = 'v6V3fKV_zWU7iw1DrpO1rknX';
  if (j.tokens) {                                   // clasp 3.x
    const t = j.tokens.default || Object.values(j.tokens)[0] || {};
    return { refresh: t.refresh_token, id: t.client_id || CLASP_ID, secret: t.client_secret || CLASP_SECRET };
  }
  if (j.token) {                                    // clasp 2.x
    const o = j.oauth2ClientSettings || {};
    return { refresh: j.token.refresh_token, id: o.clientId || CLASP_ID, secret: o.clientSecret || CLASP_SECRET };
  }
  if (j.refresh_token) return { refresh: j.refresh_token, id: j.client_id || CLASP_ID, secret: j.client_secret || CLASP_SECRET };
  die('CLASPRC_JSON does not contain a refresh token — run `clasp login` again and copy ~/.clasprc.json');
}

async function accessToken(c) {
  if (!c.refresh) die('No refresh_token in CLASPRC_JSON');
  const r = await fetchFn('https://oauth2.googleapis.com/token', {
    method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: c.refresh, client_id: c.id, client_secret: c.secret }).toString()
  });
  const j = await r.json();
  if (!r.ok || !j.access_token) die('Google sign-in failed (' + (j.error_description || j.error || r.status) + ') — run `clasp login` again and update the CLASPRC_JSON secret');
  return j.access_token;
}

let TOKEN = '';
async function api(method, url, body) {
  const r = await fetchFn(url, { method, headers: { Authorization: 'Bearer ' + TOKEN, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const text = await r.text();
  let j = {}; try { j = text ? JSON.parse(text) : {}; } catch (e) { j = { raw: text.slice(0, 300) }; }
  if (!r.ok) {
    const m = (j.error && j.error.message) || j.raw || ('HTTP ' + r.status);
    if (/has not been used|is disabled|not enabled/i.test(m)) die('Apps Script API is off for this account — turn it on at https://script.google.com/home/usersettings (' + m + ')');
    die(method + ' ' + url.replace(API, '…') + ' → ' + m);
  }
  return j;
}

/* ---------- files ---------- */
function projectFiles(manifest) {
  const files = [];
  for (const f of fs.readdirSync(SRC).sort()) {
    const p = path.join(SRC, f), src = fs.readFileSync(p, 'utf8');
    if (f === 'appsscript.json') files.push({ name: 'appsscript', type: 'JSON', source: JSON.stringify(manifest, null, 2) });
    else if (f.endsWith('.gs')) files.push({ name: f.slice(0, -3), type: 'SERVER_JS', source: src });
    else if (f.endsWith('.html')) files.push({ name: f.slice(0, -5), type: 'HTML', source: src });
  }
  return files;
}
const accessOf = d => {
  const w = (d.entryPoints || []).find(e => e.entryPointType === 'WEB_APP');
  return w && w.webApp && w.webApp.entryPointConfig ? w.webApp.entryPointConfig.access : '?';
};

async function release(files, deploymentId, label, expectAccess) {
  await api('PUT', API + '/content', { scriptId: SCRIPT_ID, files });
  const v = await api('POST', API + '/versions', { description: 'v' + VERSION + ' · ' + label + (SHA ? ' · ' + SHA : '') });
  const d = await api('PUT', API + '/deployments/' + deploymentId, { deploymentConfig: {
    scriptId: SCRIPT_ID, versionNumber: v.versionNumber, manifestFileName: 'appsscript',
    description: 'v' + VERSION + ' · ' + label } });
  const acc = accessOf(d);
  log(label + ': version ' + v.versionNumber + ' deployed · access ' + acc);
  if (acc !== '?' && acc !== expectAccess) die(label + ' access is ' + acc + ', expected ' + expectAccess);
  return v.versionNumber;
}

(async () => {
  if (!SCRIPT_ID) die('SCRIPT_ID secret is missing');
  if (!PUBLIC_ID || !SECURE_ID) die('PUBLIC_DEPLOYMENT_ID / SECURE_DEPLOYMENT_ID are missing');
  if (PUBLIC_ID === SECURE_ID) die('The two deployment IDs are identical');
  const base = JSON.parse(fs.readFileSync(path.join(SRC, 'appsscript.json'), 'utf8'));
  if (!base.webapp) die('apps-script/appsscript.json has no "webapp" section');
  const pub = JSON.parse(JSON.stringify(base)); pub.webapp.access = 'ANYONE_ANONYMOUS';
  const dom = JSON.parse(JSON.stringify(base)); dom.webapp.access = 'DOMAIN';

  TOKEN = await accessToken(credentials());
  log('Signed in to Google');

  // both deployments must already exist (never create new ones — links and QR codes would change)
  const list = await api('GET', API + '/deployments?pageSize=50');
  const ids = (list.deployments || []).map(d => d.deploymentId);
  for (const [id, n] of [[PUBLIC_ID, 'visitors (A)'], [SECURE_ID, 'admin (B)']])
    if (ids.indexOf(id) < 0) die('Deployment ' + n + ' ' + id.slice(0, 12) + '… not found in this script — check SCRIPT_ID');

  const files = projectFiles(pub);
  log('Uploading ' + files.length + ' files: ' + files.map(f => f.name).join(', '));
  await release(files, PUBLIC_ID, 'visitors (Anyone)', 'ANYONE_ANONYMOUS');
  await release(projectFiles(dom), SECURE_ID, 'admin (SRU only)', 'DOMAIN');
  await api('PUT', API + '/content', { scriptId: SCRIPT_ID, files });   // leave the editor with the standard manifest
  log('Editor content restored to the standard manifest');
  writeSummary('✅ v' + VERSION + ' is live on both deployments');
})().catch(e => die(String(e && e.stack || e)));
