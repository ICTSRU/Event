# Changelog — SRU Event Attendance & Management Platform

## v5.7 — 2026-12-24 (commit bdbcc70)
- **Auto sign-in from the browser (الدخول التلقائي)** — on by default:
  - After the first sign-in, opening the platform link (https://ictsru.github.io/Event/) goes straight to the platform without the sign-in screen; Google signs the user in silently while the browser keeps its SRU Google session.
  - The choice is per browser («الدخول التلقائي من هذا المتصفح في المرات القادمة»). The old «تخطَّ هذه الشاشة» choice carries over.
  - Turn it on or off from inside the platform: **مساعدة ▸ الدخول التلقائي**; or open the link with `#noauto` (turn off) or `#login` (show the screen once).
  - Deep link: `?page=dashboard` opens the dashboard directly.
  - The «not authorised» page now has **تبديل حساب Google** and **شاشة الدخول (وإيقاف الدخول التلقائي)**, so a wrong account never loops.

## v5.6 — 2026-12-23 (commit a61e1de)
- **Help menu (زر «مساعدة»)** in the admin console and the dashboard header:
  - **فيديو شرح المنصة** — a 1½-minute guide video (Arabic captions, no sound) covering: creating an event, the QR code and screen mode, visitor check-in from a phone, the attendance report, e-mailing attendees, the evaluation request, the PDF report, the dashboard drill-downs, and the help menu. Stored at `assets/help/platform-guide.mp4` (poster `platform-guide.jpg`) on GitHub Pages; can also be opened in a new tab.
  - **الخطوات السريعة** — seven short steps from creating an event to the dashboard, with a link to the video.
  - **الدعم الفني** — e-mail to servicedesk@sr.edu.sa.

## v5.5 — 2026-12-10 (commit 9e82faf)
- Add files via upload

## v5.4 — 2026-12-03 (commit 3a22d84)
- **Automatic release from GitHub** (`.github/workflows/deploy.yml`): every push to `main` that changes the platform raises the version number (one digit after the point: 5.9 → 6.0), updates the version shown on every page and in this file, uploads `apps-script/` to Apps Script and updates both deployments (visitors = Anyone, admin = SRU only — links and QR codes unchanged), checks the live link, then commits the new version back to `main`.
- **Google Sheet «Releases» tab**: one row per deployed version (time, version, commit, note), written by the web app on the first call of a new version.
- **E-mail header redesigned**: platform name, divider, then the event title on its own full-width row (Outlook used to wrap long titles around the logo block); title size adapts to its length; location, date · time and sponsor in an aligned details box.
- Version numbers never repeat: the release continues from the highest of `Code.gs` and the CHANGELOG headings, and fixes any stale version label.
- New public action `?action=version` (returns the running version; used by the live check).
- Secrets used: `CLASPRC_JSON`, `SCRIPT_ID`. The two deployment IDs are set in the workflow file (`DEPLOYMENT_ID` is not needed).

## v5.3 — 2026-11-04
- **Event PDF report (تقرير PDF)** — new tab on each event page (design approved from the v5.3 preview):
  - Contents: event details (organizer, sponsor, place, status, QR mode) and **attendance summary** (6 KPIs: attendees, SRU / external, evaluation responses and rate, average satisfaction, share satisfied), check-ins per 10 minutes, agenda; **evaluation** (average, 1–5 distribution, suggestions without names); **attendance list** (name, e-mail, check-in time, thank-you e-mail) with an option to hide attendee e-mails for external recipients.
  - **Preview** (on screen) and **Download PDF** (`Event_Report_<EventID>.pdf`).
  - **Send by e-mail:** type one or more addresses (Enter / comma; up to 20), quick picks for the sponsor's and your own address, editable subject and message, «send a copy to me first». Sent from itoc@sr.edu.sa with the PDF attached, one message per recipient, logged in `MailLog`.
  - Viewers can preview / download; sending needs organizer or admin (checked on the server).
- New file **`Report.gs`** (report data, table-based HTML → PDF via Google's converter, sending). `sendMail_` now passes attachments.

## v5.2 — 2026-10-24
- **Applied SRU Brand Kit v1.0** (https://ictsru.github.io/brand/) to every page:
  - White brand bar with the kit's official SRU and ICTD logos at 40 px (32 px on phones).
  - **SRU Tech Background · Network** (animated network over purple→blue) on the header bands: admin console and dashboard top bar, check-in and evaluation event header, and a new platform band on the sign-in page. App mark at 60 px in the header band.
  - Kit footer on every page (`.sru-tech-bg-dark`): «For Support: Dial * or Send email to servicedesk@sr.edu.sa», ITOC badge, platform name and version.
  - Pages link the kit files (`sru-shell.css`, `sru-tech-bg.css`) so future kit updates apply automatically, and carry an embedded copy of kit v1.0 as a fallback if the kit site is unreachable.
  - Motion stops for "reduce motion"; backgrounds are removed when printing (kit behaviour).
- E-mails: kit logos (SRU, ICTD, ITOC); the header stays solid purple as the kit advises for mail clients.
- No server logic or sheet change.

## v5.1 — 2026-10-24
- Fix: e-mails sent from itoc@sr.edu.sa showed «�����» in place of the icons (📍 🤝 🗓️ 🕘 🌟). Gmail's sending service (used for the ITOC address since v5.0) corrupts characters outside the Basic Multilingual Plane. `sendMail_` now sends them as HTML entities in the message body and removes them from the subject and plain-text part. Arabic and English text were not affected.

## v5.0 — 2026-10-24
- **All e-mails are sent from itoc@sr.edu.sa** (thank-you, bulk, evaluation and test copies, access notices). New `MAIL_FROM` setting in `Code.gs`; sender name «ITOC · منصة حضور وإدارة الفعاليات».
  - Uses Gmail's "Send mail as": `itoc@sr.edu.sa` must be a verified send-as address of the account that deploys the web app.
  - Until that is set up, mail still goes out from the deploying account with **Reply-To: itoc@sr.edu.sa** — nothing stops working.
  - `checkMailSender()` (run from the editor) shows whether the alias is ready; `setup()` runs it too. The «مراسلة الحضور» tab shows the current sender status.
- Manifest: adds the Gmail scope (`https://mail.google.com/`) — one-time re-authorization required.
- All mail calls go through one helper (`sendMail_`), so the sender can be changed in one place.

## v4.9 — 2026-10-19
- **Dashboard: organizer filter (الجهة المنظمة)** next to period / status / event. The list shows only organizers that have events in the chosen period and status, in the official department order, with event counts; non-SRU organizers are grouped under «جهات أخرى». All KPIs, charts, tables and exports follow the filter.
- **New section «ملخص حسب الجهة المنظمة»**: per organizer — events, attendees (with bar), average attendance per event, evaluation responses, response rate, average satisfaction (1–5) and share satisfied (4–5); sorted by attendees. Own **Excel** button (`Events_by_Organizer_YYYY-MM-DD.csv`) for periodic reports. Included in print / PDF.
- Events summary table and its Excel export gain an Organizer column.
- The official department list now lives in `Client.html` and is shared by the admin console and the dashboard; the old name «الإدارة التنفيذية للاتصال وتقنية المعلومات» is counted under the current name.
- No server or sheet change.

## v4.8 — 2026-10-19
- **Organizer (الجهة المنظمة) is now a dropdown** of the official SRU departments (sru-departments, October 2026 — 54 names in 8 groups, from the President's Office down; «سند» indented under مكتب القبول). Names are used verbatim.
  - New events default to «الإدارة التنفيذية للاتصالات وتقنية المعلومات».
  - «جهة أخرى…» at the end opens a text box for organizers outside the university or not on the list.
  - Editing older events: the old name «الإدارة التنفيذية للاتصال وتقنية المعلومات» is mapped to the current name; any other free-text organizer opens as «جهة أخرى» with its text kept.
- No server or sheet change (the organizer is still stored as text in column F).

## v4.7 — 2026-10-19
- **Event sponsor (راعي الفعالية)** — two optional fields in the new/edit event form: sponsor name and sponsor e-mail (format checked in the form and on the server).
  - Sponsor name appears on: the event page in the admin console (with the e-mail as a mailto link), the check-in page header («برعاية: …»), the thank-you / bulk / evaluation e-mails, and the printed QR poster.
  - Sponsor e-mail is shown only inside the admin console — it is never sent to the public visitor pages.
- Backend: new `Sponsor` (N) and `SponsorEmail` (O) columns in `Events` (added automatically on first save).
- Platform logo: concept 1 (Scan & Check) remains the approved logo (in place since v4.4).

## v4.6 — 2026-10-13
- **One-step update (`deploy/`)** — no more copying files one by one: `deploy.bat` (Windows, double-click) or `deploy.sh` (Mac) uploads all `apps-script/` files with Google's clasp tool and updates both deployments (A visitors = Anyone, B admin = SRU domain via `appsscript.domain.json`). Deployment URLs do not change. First run: Google sign-in and Script ID (remembered). See `deploy/README.md`.
- Platform code unchanged from v4.5 except the version number.

## v4.5 — 2026-10-13
Review of the check-in page and all e-mails (rendered at phone and desktop width).
- **Check-in & evaluation pages**
  - Header: logo + «منصة تسجيل حضور وإدارة الفعاليات» + page type on two tidy lines (the label used to wrap mid-phrase on phones).
  - Date line shows the end time: «الخميس، 15 أكتوبر 2026 في 10:00 ص – 12:00 م».
  - Agenda times in 12-hour format (10:00 ص / إلى 10:15 ص) instead of 24-hour.
  - Success, location and date icons are now built in — they no longer depend on the icon CDN (the success circle was empty when it failed to load).
- **E-mails (thank-you, bulk, evaluation, access)**
  - Purple header: logo beside the platform name and message type (two lines, no wrapping); date and time on separate lines, with the end time.
  - Agenda table: two columns (time | item + presenter under it) — the item column was squeezed to one word per line on phones; times as ص/م.
  - Thank-you: Arabic names and event names isolated inside the English lines.
  - Evaluation: Arabic and English hints on separate lines.
  - Access e-mail: clear title «تم منحك صلاحية الدخول», a «الدخول إلى المنصة» button, and the link shown left-to-right (it showed a stray leading «/»).

## v4.4 — 2026-10-13
- **Platform logo (concept 1 — Scan & Check):** three QR finder squares with a blue check mark, SRU purple #501e8c / blue #0a6eaa.
  - Admin console and dashboard: logo beside the title in the purple bar.
  - Live QR full-screen display and printed QR poster: logo above the event name.
  - Check-in and evaluation pages: logo in the event header; new browser icon (favicon) and iPhone home-screen icon.
  - Sign-in landing page (`index.html`): app icon instead of the generic logo; new favicon.
  - All e-mails (thank-you, bulk, evaluation, access): logo in the purple header (inline image `mark`).
  - Secure pages' browser icon: `FAVICON_URL` = https://ictsru.github.io/Event/favicon.png.
- New `brand/` folder: `logo-mark.svg`, `logo-mark-white.svg`, `app-icon.svg`, `favicon.svg` (sources) and PNGs — `logo-lockup.png`, `logo-lockup-white.png` (logo + Arabic/English name), `logo-mark-512.png`, `logo-mark-white-512.png`, `app-icon-512.png`, `apple-touch-icon-180.png`, `favicon-64.png`, `email-mark-96.png`.
- GitHub: new files `favicon.png` and `apple-touch-icon.png` at the repository root.

## v4.3 — 2026-10-13
- **New role «مستعرض (عرض فقط)» — Viewer.** Choose it in «المستخدمون» or type `viewer` in the AllowedUsers sheet (column C).
  - Can: open the admin console and the dashboard, view events, the agenda, attendance reports (search, Excel/CSV, print/PDF), QR codes (including the live full-screen display) and evaluation results.
  - Cannot: create or edit events, open/close registration, send bulk or evaluation e-mails (including test copies), manage users or settings.
  - The console hides those buttons and the «مراسلة الحضور» tab and shows a read-only notice. The server refuses the same actions (`requireEditor_`), so the limit holds even if the page is altered.
- Roles: admin = مسؤول النظام · user = منظم فعاليات · viewer = مستعرض (عرض فقط). Unknown values still count as منظم فعاليات.

## v4.2 — 2026-10-13
- Fix: agenda times disappeared when a new item was added. The browser time field kept a time typed without its AM/PM part as empty, so it was lost when the list was redrawn.
- Agenda «من / إلى» are now dropdowns in 5-minute steps labelled ص/م (06:00 – 23:55; existing off-grid times are kept), matching the event time picker.
- Choosing a start time with an empty end fills the end with start + 15 minutes; choosing an end time fills the next item's empty start.

## v4.1 — 2026-10-13
- **Auto-close registration (إغلاق التسجيل تلقائيًا)** — per event, in the new/edit event form: Off / at the event end / 15 min / 30 min / 1 hour / 2 hours after the end. New events default to **30 minutes after the end**; existing events stay Off until edited.
  - The form shows the exact closing time; events without an end time count from the start time.
  - Checked on every request (no time trigger needed): after the closing time the check-in page shows «التسجيل مغلق» and check-ins are refused. The admin event list records `Closed` in the sheet.
  - The event page shows «يُغلق تلقائيًا: …» / «أُغلق تلقائيًا: …».
  - Reopening an auto-closed event manually turns auto-close off for that event (otherwise it would close again at once).
- Backend: new `AutoCloseMin` column (M) in `Events` (added automatically). `publicEvent_` returns `autoCloseMin`, `closesAt`, `autoClosed`.

## v4.0 — 2026-10-13
- **QR mode per event:** the event form now has a selector — **ثابت (Static)** / **كل 30 ثانية** / **كل 60 ثانية** / **كل 120 ثانية** — replacing the single dynamic-QR checkbox.
  - Scan tolerance follows the interval (at least ~1 minute): 30 s → up to 1.5 min, 60 s → up to 2 min, 120 s → up to 4 min after the code first appears.
  - The countdown, full-screen display and help texts show the event's own interval.
  - Codes are signed with the interval, so changing an event's interval invalidates codes shown before the change.
- Backend: `QrMode` column (L) now stores `Dynamic:30`, `Dynamic:60` or `Dynamic:120` (empty = static). Events saved as `Dynamic` in v3.8–v3.9 continue as 60 seconds. `publicEvent_` returns `qrStep`.

## v3.9 — 2026-10-13
- Dynamic QR now changes every **60 seconds** (was 30). A scan is accepted while the code is current or one code old (up to 2 minutes after it first appears). Countdown, full-screen display and help texts updated.

## v3.8 — 2026-10-13
- **Dynamic QR (رمز QR متغيّر كل 30 ثانية)** — optional per event (checkbox in the new/edit event form). Stops check-ins from people who are not in the room.
  - The QR tab shows a live code that changes every 30 seconds with a countdown; «عرض على الشاشة» opens a full-screen display for the hall screen/projector (Esc to close).
  - Each code is signed by the server (HMAC). A scan is accepted while the code is current or up to 2 codes old (≈ 1.5 minutes), so a photo or forwarded link stops working shortly after.
  - A valid scan gives the visitor a 20-minute ticket to finish the form (survives a page refresh); the one-time key is removed from the address bar.
  - Expired codes show «انتهت صلاحية رمز QR — امسح الرمز المعروض على الشاشة مرة أخرى».
  - Download/poster buttons are hidden for dynamic events (a printed code would expire). Normal events and existing printed posters are unchanged.
- Backend: new `QrMode` column (L) in `Events` (added automatically); new admin action `qrToken`; `getEvent` / `checkin` validate the code or ticket for dynamic events.
- All files carry v3.8 (full Apps Script package, so the version shown is consistent everywhere).

## v3.7 — 2026-10-13
- Fix: QR codes and evaluation links pointed to `melmahdy-2030.github.io/event/` (an old copy still on v1.2). `PUBLIC_PAGES_URL` now points to the live repository **ICTSRU/Event** — https://ictsru.github.io/Event/.

## v3.6 — 2026-10-13
- Fix: the QR check-in page showed unstyled with all sections visible — the GitHub repo still held v1.2 files at its root, so `assets/…` (styles, config, API script, logos) were not found.
- Visitor pages (`checkin.html`, `feedback.html`) and the sign-in landing (`index.html`) are now **self-contained**: styles, configuration, API script and logos are embedded. They work regardless of how files are uploaded (no `assets/` folder needed on GitHub).

## v3.5 — 2026-10-12
- Secure web-app URL (deployment "Anyone within Sulaiman Al Rajhi University") set in `github/index.html` (`WEB_APP_URL`) and `SecureAccess.gs` (`PLATFORM_URL`) — sign-in button and console ↔ dashboard links work without manual settings.

## v3.4 — 2026-10-12
- Pre-configured for GitHub repository `melmahdy-2030/event`: `PUBLIC_PAGES_URL` = https://melmahdy-2030.github.io/event/ (QR codes and evaluation links work without a manual settings step).
- README: GitHub upload must keep the `assets/` folder — the live repo had all files at the root, so `assets/…` (styles, scripts, logos, config) were not found.

## v3.3 — 2026-10-12
- **Applied SRU Secure Access Kit v1.4.** The admin console and dashboard now run inside Apps Script (`Admin.html`, `Dashboard.html`) and are limited to SRU Google accounts (@sr.edu.sa) on the **AllowedUsers** list. `OWNER_EMAILS` are always allowed.
  - Every server call (`google.script.run.api`) re-checks the account. Not-listed and non-SRU accounts see the kit's `Denied` page.
  - Every sign-in is logged to **AccessLog**: e-mail, date, time, day, result. 30-minute de-duplication; refused attempts logged; Sheet menu for summary and purge.
  - Branded sign-in landing page on GitHub (`github/index.html`, kit design). `dashboard.html` on GitHub now redirects to it.
- Replaces the v3.2 e-mail + password sign-in (`Users.gs` removed; delete it from the project). The shared admin key is gone.
- The public JSON API (check-in, evaluation) is unchanged. Admin actions are refused on it.
- «المستخدمون» (admins) now manages AllowedUsers: add an @sr.edu.sa account with an optional notification e-mail, change role, suspend or reactivate, and see the last sign-in.
- «⚙ الإعدادات» (admins): visitor pages URL (QR codes), secure platform URL, landing URL — stored in Script Properties instead of the browser.
- QR tab warns until the visitor pages URL is set.
- Repository layout: `apps-script/` and `github/`.

## v3.2 — 2026-10-12
- **Sign-in with e-mail and password (رمز الدخول)** for the admin console and the dashboard — replaces the shared admin key, which is removed from `config.js` and from Script Properties.
  - New `Users` sheet; passwords stored as salted, iterated SHA-256 hashes.
  - Server-side sessions: end after 6 hours of inactivity or on «خروج»; «تذكرني» keeps the session on that device.
  - 5 wrong attempts lock sign-in for 15 minutes.
  - «نسيت رمز الدخول؟»: 6-digit code by e-mail (15 min, 5 tries); the current password keeps working until reset; same reply for unknown e-mails.
  - First sign-in / admin reset forces choosing a personal password (min 8 characters, letters + digits).
  - Roles: مسؤول النظام (admin — everything + user management) and منظم فعاليات (organizer).
  - «المستخدمون» window (admins): add user (invitation e-mail with temporary password), change role, send new temporary password, disable/enable; cannot disable or demote yourself; at least one active admin is kept.
- `setup()` creates the first admin (the deploying account) and e-mails a temporary password; `resetMyPassword()` recovers access from the editor.
- Visitor pages (check-in, evaluation) are unchanged and need no sign-in.
- Manifest adds `userinfo.email` scope.

## v3.1 — 2026-10-12
- Easier date & time selection in the event form (replaces the browser's English date-time fields):
  - Arabic month calendar (Sunday-first, today outlined, Fridays marked, past days dimmed) with month navigation.
  - Quick date buttons: اليوم / غدًا / بعد غد / بعد أسبوع.
  - Start and end time dropdowns in 15-minute steps labelled ص/م, plus quick start buttons (8 ص … 1 م).
  - Duration buttons (30 دقيقة … 4 ساعات) set the end time automatically; changing the start keeps the chosen duration (default 1 hour).
  - Live Arabic summary, e.g. «الخميس، 15 أكتوبر 2026 — من 10:00 ص إلى 12:00 م (ساعتان)», with warnings for past dates or an end before the start.
- Stored format unchanged (YYYY-MM-DDTHH:MM) — no Apps Script change needed. Existing off-grid times (e.g. 15:07) are kept when editing.

## v3.0 — 2026-10-11
- Admin console now detects when the Apps Script backend runs older code than the pages and shows a red banner with the exact update steps (root cause of "agenda not shown": the server was still on pre-v2.9 code, so the Agenda column was never created or saved).
- After saving an event with an agenda, a warning appears if the server did not store it.
- Backend: `listEvents` returns `version`.

## v2.9 — 2026-10-11
- **Event agenda (برنامج الفعالية):** the new/edit event form has an agenda editor — add items line by line (from, to, item, presenter), reorder (↑ ↓), delete; Enter adds the next line; the next item's start time is pre-filled from the previous item's end (first item from the event start). Up to 40 items.
- Agenda is shown on: the event page in the admin console, the visitor check-in page, the thank-you e-mail (Outlook-safe table) and the printable QR poster (first 10 items).
- Backend: new `Agenda` column (K) in `Events`; older sheets get the header automatically (schema upgrade in `ensureSheet_`); agenda items validated and length-limited.

## v2.8 — 2026-10-11
- Dashboard: the free-text event search is replaced by an **event dropdown** (الفعالية · Event) listing events newest first with their date; choosing one shows that event's figures only.
- The dropdown follows the Period and Status filters (lists only matching events, shows their count) and keeps the selection when data refreshes.

## v2.7 — 2026-10-11
- Fix: evaluations were never saved (Feedback sheet empty) — the submit request `?action=feedback` was blocked before reaching Apps Script (privacy/ad-block style URL filters), while page loading worked.
  - Submission now uses the neutral action `rate`, sent by POST in the request body; on a network failure it retries by GET. The server accepts both (`feedback` kept as alias).
  - Public pages no longer send the admin key with visitor requests.
  - Error box on the evaluation page shows a short technical detail for diagnosis.

## v2.6 — 2026-10-11
- Fix: bulk e-mails (مراسلة الحضور, e.g. the post-event thank-you template) lost their line breaks in Outlook and reordered Arabic/English text and dates.
  - Each line of the message becomes its own paragraph with an explicit direction (Arabic → RTL, otherwise LTR); blank lines are kept as spacing.
  - Latin names/values inside Arabic lines are direction-isolated; `{date}` now renders as the Arabic long date (e.g. «الخميس، 15 أكتوبر 2026 في 03:07 م»).
  - Header label for these e-mails: «رسالة للمشاركين · Message to attendees» (was "Attendance check-in").
- Admin preview uses the same Arabic date format.

## v2.5 — 2026-10-11
- Fix: evaluation page could show "Network error" on submit when the server reply was lost.
  - Safe calls (`getEvent`, `checkStatus`, `fbInfo`, `feedback`) now retry automatically up to 3 times on a network failure.
  - Before showing an error, the page re-reads the saved answer (3 checks) and shows success if it was stored.
  - Clearer bilingual message when the server is truly unreachable.

## v2.4 — 2026-10-11
- Evaluation tab: **إرسال نسخة تجريبية لي** — sends one copy of the evaluation e-mail to a chosen address (default `TEST_EMAIL` in `config.js`, remembered per browser).
- Test copies carry preview links (`&test=1`, separately signed): the evaluation page opens in preview mode, works without an attendance record, and never saves the answer. Subject is prefixed with "[نسخة تجريبية · TEST]"; logged in `MailLog`.
- Backend: new admin action `testFeedback`.

## v2.3 — 2026-10-11
- Fix: evaluation e-mail rating buttons broke apart in Outlook desktop (Word rendering engine). Buttons are now table cells with plain links — consistent in Outlook, Gmail and mobile.
- Fix: `check.png` appeared as an attachment in the evaluation and bulk e-mails. Each e-mail now embeds only the images it uses.

## v2.2 — 2026-10-11
- **Event evaluation (تقييم الفعالية):**
  - Evaluation e-mail with one overall-satisfaction question on a 5-point Likert scale (clickable 1–5 buttons) and an open question for suggestions.
  - New `feedback.html` page: personal signed link per attendee (HMAC token), rating pre-selected from the e-mail, optional suggestions, edit previous answer; one response per person per event.
  - Responses saved to the new `Feedback` sheet (created automatically).
  - Admin console: new **تقييم الفعالية** tab — responses, response rate, average satisfaction, send request to attendees who have not answered yet.
  - Automation: `installFeedbackTrigger()` sends the evaluation automatically 1 hour after each event ends (hourly check, once per event).
  - Dashboard: satisfaction KPIs, rating distribution, average satisfaction per event, suggestions list (search, filter by rating, export), responses and average columns in the events summary.
- Backend: new `Feedback.gs`; actions `fbInfo`, `feedback` (public, signed) and `feedbackStatus`, `sendFeedback` (admin); `dashboard` now returns feedback. Manifest adds `script.scriptapp` scope (for the automatic trigger).

## v2.1 — 2026-10-11
- New **dashboard.html** — لوحة مؤشرات الفعاليات والحضور:
  - 6 KPIs: events (open), check-ins, unique people, average per event, repeat-attendance rate, thank-you e-mail rate.
  - Charts: attendees per event (top 12), monthly trend, check-ins by hour, by weekday, internal (sr.edu.sa) vs external, top e-mail domains — with hover tooltips.
  - Tables: events summary with share of total; most engaged (repeat) attendees.
  - Filters: period (30/90 days, month, year, custom), status, search; optional 1-minute auto-refresh; Excel (CSV) export; print/PDF.
- Backend: new admin action `dashboard` (all events + check-ins in one call) — requires a new deployment version.
- Admin console: **لوحة المؤشرات** button in the header.

## v2.0 — 2026-10-11
- Overview: removed the **رصيد البريد اليومي · Mail quota** tile (four KPI tiles remain: events, open, attendees, average per event).

## v1.9 — 2026-10-11
- Admin console header: **قاعدة البيانات** and **الإعدادات** buttons hidden.
- Settings still reachable by opening `index.html#settings`, and open automatically if the admin key or connection fails.

## v1.8 — 2026-10-11
- Redesigned thank-you e-mail to match the check-in page: logo band (university right, ICTD left), purple event header with location and Arabic long date, blue stripe, green check badge with "تم تسجيل حضورك بنجاح / Your attendance has been recorded", bilingual thanks, ITOC footer.
- Logos embedded as inline images (new `EmailAssets.gs`) — displayed in Outlook/Gmail without "download pictures".
- Table-based, inline-styled layout for Outlook compatibility; bulk e-mails use the same branded shell.

## v1.7 — 2026-10-11
- Fix: on iPhone/Safari the check-in page could show "Network error" although the attendance was saved and the thank-you e-mail sent.
  - Visitor actions (`getEvent`, `checkin`, `checkStatus`) now use a simple GET request, which follows the Apps Script redirect reliably.
  - If the reply is still lost, the page confirms the registration with the new `checkStatus` action (up to 3 tries) and shows success.
- Backend: `doGet` handles `checkin` and `checkStatus` (requires a new deployment version).

## v1.6 — 2026-10-11
- Admin key preset in `assets/config.js` (`ADMIN_KEY`) — the admin console connects without entering the key. A key typed in Settings still overrides it on that browser.
- Security note: the key is readable by anyone who can open `config.js` on a public site; rotate it in Script Properties if exposed.

## v1.5 — 2026-10-11
- Fix: QR code did nothing on phones when the admin console was opened from the local computer (QR contained a `file://` / localhost link).
- New **Public site URL** setting (`PUBLIC_URL` in `config.js` or Settings) — QR codes and check-in links are always built from the published GitHub Pages address.
- Warning shown on the QR tab when the check-in link is not reachable from phones.

## v1.4 — 2026-10-11
- Fix: "Network error" when the Settings URL field contained extra text (e.g. `API_URL: '…'`). The pasted value is now cleaned to the bare `https://script.google.com/…/exec` URL; invalid input is rejected with a clear message.
- A previously saved bad URL in the browser is ignored automatically; the default from `config.js` is used.
- Clearer network-error message and Settings hint.

## v1.3 — 2026-10-11
- Backend linked directly to the data Google Sheet by ID (`SPREADSHEET_ID` in `Code.gs`) — works whether the Apps Script project is bound to the sheet or standalone.
- Missing tabs (Events / Attendance / MailLog) are recreated automatically with headers.
- Manifest scope changed to `spreadsheets` (required by `openById`).
- Admin console: new **قاعدة البيانات** button opening the Google Sheet; connection check now shows the linked sheet name.

## v1.2 — 2026-10-11
- Connected the front end to the live Apps Script Web App (`assets/config.js` → `API_URL`); demo mode is no longer active by default.

## v1.1 — 2026-10-11
- Renamed to **منصة تسجيل حضور وإدارة الفعاليات · Event Attendance & Management Platform** (page titles, header, footer, e-mail sender name, docs).
- Added official logos: `logo-sru.png` (header right), `logo-ictd.png` (header left), `logo-itoc.png` (footer, linked to the ITOC forms hub); also used on the printable QR poster and printed report.
- Header logos scale down on small phone screens.

## v1.0 — 2026-10-11
Initial release.

- Admin console (`index.html`): create/edit events (name, location, start/end, organizer, description), Open/Closed registration toggle, search/filter list, all-events overview with KPIs.
- QR code per event with copy link, PNG download and printable A4 poster.
- Public bilingual check-in page (`checkin.html`): name + e-mail, duplicate protection, closed-event handling, "register another person".
- Automatic bilingual thank-you e-mail (SRU-branded HTML) on check-in.
- Attendance report: KPIs, check-ins by hour, searchable list, CSV/Excel export (UTF-8 BOM for Arabic), print/PDF.
- Bulk e-mail to all attendees of an event with `{name} {event} {date} {location}` placeholders, preview, quota guard and `MailLog`.
- Apps Script backend with admin key, script lock on check-in, formula-injection protection.
- Built-in demo mode when no API URL is configured.
