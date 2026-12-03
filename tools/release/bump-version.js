#!/usr/bin/env node
/**
 * Version bump for the SRU Event Attendance & Management Platform (v5.4).
 * Rule: one digit after the decimal point — 5.3 → 5.4 … 5.9 → 6.0 (never 5.10).
 *
 * Updates only the places that show the CURRENT version (historical "(v4.1)" comments are left alone):
 *   apps-script/Code.gs  APP_VERSION, RELEASE_SHA, RELEASE_NOTE, " * Version:" header
 *   *.html / *.gs        <title>… — vX.Y</title>, <span class="v">vX.Y</span>, <span class="ver …">vX.Y</span>,
 *                        VERSION: 'X.Y' / "X.Y", <meta name="version" content="X.Y">, "إلى vX.Y", "· vX.Y"
 *   CHANGELOG.md         "## Unreleased" becomes "## vX.Y — date"; otherwise a new section is added
 *
 * Usage: node bump-version.js [repoRoot]   env: RELEASE_SHA, RELEASE_NOTE, FORCE_VERSION (optional)
 * Prints the new version and writes `version=` / `previous=` to $GITHUB_OUTPUT when present.
 */
'use strict';
const fs = require('fs');
const path = require('path');

const root = path.resolve(process.argv[2] || '.');
const codePath = path.join(root, 'apps-script', 'Code.gs');
const code = fs.readFileSync(codePath, 'utf8');
const m = /const APP_VERSION = '(\d+)\.(\d)';/.exec(code);
if (!m) { console.error('APP_VERSION not found in apps-script/Code.gs'); process.exit(1); }
const old = m[1] + '.' + m[2];
// Never reuse a number: continue from the highest of Code.gs and the CHANGELOG headings (v5.5)
const num = v => { const [a, b] = v.split('.').map(Number); return a * 10 + b; };
let base = old;
try {
  const cl0 = fs.readFileSync(path.join(root, 'CHANGELOG.md'), 'utf8');
  for (const h of cl0.matchAll(/^## v(\d+\.\d)\b/gm)) if (num(h[1]) > num(base)) base = h[1];
} catch (e) { /* no changelog */ }

function next(v) {
  const [maj, min] = v.split('.').map(Number);
  return min >= 9 ? (maj + 1) + '.0' : maj + '.' + (min + 1);
}
const forced = (process.env.FORCE_VERSION || '').trim().replace(/^v/i, '');
if (forced && !/^\d+\.\d$/.test(forced)) { console.error('FORCE_VERSION must look like 5.4'); process.exit(1); }
const ver = forced || next(base);
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const O = '\\d+\\.\\d';   // any X.Y in a display position (so stale labels are fixed too)

// Display patterns — each keeps everything except the number
const PATTERNS = [
  [new RegExp("(const APP_VERSION = ')" + O + "(';)"), '$1' + ver + '$2'],
  [new RegExp('(^ \\* Version: )' + O + '\\b', 'm'), '$1' + ver],
  [new RegExp('(— v)' + O + '(</title>)', 'g'), '$1' + ver + '$2'],
  [new RegExp('(<span class="v">v)' + O + '(</span>)', 'g'), '$1' + ver + '$2'],
  [new RegExp('(<span class="ver[^"]*">v)' + O + '(</span>)', 'g'), '$1' + ver + '$2'],
  [new RegExp('(VERSION:\\s*[\'"])' + O + '([\'"])', 'g'), '$1' + ver + '$2'],
  [new RegExp('(<meta name="version" content=")' + O + '(">)', 'g'), '$1' + ver + '$2'],
  [new RegExp('(إلى v)' + O + '(?![\\d])', 'g'), '$1' + ver],
  [new RegExp("(' · v)" + O + "(')", 'g'), '$1' + ver + '$2'],
  [new RegExp('( · v)' + O + '(</(?:div|p)>)', 'g'), '$1' + ver + '$2'],
  [new RegExp('(<div class="small muted">v)' + O + '(</div>)', 'g'), '$1' + ver + '$2'],
  [new RegExp("('قبل v)" + O + "(')", 'g'), '$1' + ver + '$2']
];

function walk(dir, out) {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    if (f.name.startsWith('.') || f.name === 'node_modules' || f.name === 'tools') continue;
    const p = path.join(dir, f.name);
    if (f.isDirectory()) walk(p, out);
    else if (/\.(html|gs|js)$/.test(f.name)) out.push(p);
  }
  return out;
}

const changed = [];
let total = 0;
for (const file of walk(root, [])) {
  let s = fs.readFileSync(file, 'utf8'), n = 0;
  for (const [re, rep] of PATTERNS) {
    const hits = s.match(new RegExp(re.source, re.flags.includes('g') ? re.flags : re.flags + 'g'));
    if (hits) { n += re.flags.includes('g') ? hits.length : 1; s = s.replace(re, rep); }
  }
  if (file === codePath) {
    const sha = (process.env.RELEASE_SHA || '').slice(0, 12).replace(/[^0-9a-f]/gi, '');
    const note = (process.env.RELEASE_NOTE || '').split('\n')[0].slice(0, 200).replace(/\\/g, '\\\\').replace(/'/g, "\\'");
    s = s.replace(/const RELEASE_SHA = '[^']*';/, "const RELEASE_SHA = '" + sha + "';")
         .replace(/const RELEASE_NOTE = '(?:[^'\\]|\\.)*';/, "const RELEASE_NOTE = '" + note + "';");
  }
  if (n) { fs.writeFileSync(file, s); changed.push(path.relative(root, file) + ' (' + n + ')'); total += n; }
  else if (file === codePath) fs.writeFileSync(file, s);
}
if (!changed.some(c => c.startsWith(path.join('apps-script', 'Code.gs')))) { console.error('Code.gs was not updated'); process.exit(1); }

// CHANGELOG
const clPath = path.join(root, 'CHANGELOG.md');
const date = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Riyadh' });
const note = (process.env.RELEASE_NOTE || '').trim();
if (fs.existsSync(clPath)) {
  let cl = fs.readFileSync(clPath, 'utf8');
  const auto = note ? '- ' + note.split('\n').filter(Boolean).join('\n- ') + '\n' : '';
  const shaTxt = process.env.RELEASE_SHA ? ' (commit ' + process.env.RELEASE_SHA.slice(0, 7) + ')' : '';
  if (/^## Unreleased.*$/m.test(cl)) {
    cl = cl.replace(/^## Unreleased.*$/m, '## v' + ver + ' — ' + date + shaTxt);
  } else {
    const entry = '## v' + ver + ' — ' + date + shaTxt + '\n' + (auto || '- Automatic release.\n') + '\n';
    const i = cl.indexOf('\n## ');
    cl = i >= 0 ? cl.slice(0, i + 1) + entry + cl.slice(i + 1) : cl + '\n' + entry;
  }
  fs.writeFileSync(clPath, cl);
  changed.push('CHANGELOG.md');
}

console.log('v' + old + ' -> v' + ver + ' · ' + total + ' version labels in ' + (changed.length - 1) + ' files');
changed.forEach(c => console.log('  ' + c));
if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, 'version=' + ver + '\nprevious=' + old + '\n');
