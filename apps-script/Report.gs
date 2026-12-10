/**
 * Event PDF report (v5.3) — تقرير الفعالية
 * Sections: event details + attendance summary (KPIs, check-in timing, agenda) · evaluation (distribution, average,
 * suggestions without names) · attendance list (optionally with e-mails hidden).
 * Built as simple table-based HTML (the layout Google's HTML→PDF converter renders reliably) and converted with
 * Blob.getAs('application/pdf'). Sent from MAIL_FROM through sendMail_ with the PDF attached and logged in MailLog.
 */
const RPT_PURPLE = '#501e8c', RPT_DARK = '#3a1464', RPT_LIGHT = '#f0ebf8', RPT_BG = '#f7f5fb', RPT_MUTED = '#6b5a80', RPT_BLUE = '#0a6eaa';
const RPT_MAX_TO = 20;

/* ------------------------------ data ------------------------------ */
function reportData_(id) {
  const ev = findEvent_(id);
  if (!ev) throw new Error('Event not found');
  const att = rows_(SH_ATT).filter(function (r) { return r.EventID === ev.EventID; })
    .map(function (r) { return { t: String(r.Timestamp || ''), n: r.FullName, m: String(r.Email || '').toLowerCase(), s: r.ThankYouSent }; })
    .sort(function (a, b) { return a.t.localeCompare(b.t); });
  const fb = fbRows_().filter(function (f) { return f.e === ev.EventID && f.r >= 1 && f.r <= 5; });
  return { ev: ev, pub: publicEvent_(ev), att: att, fb: fb };
}

function rptTime_(ts) { const m = /T?(\d{2}):(\d{2})/.exec(String(ts).replace(' ', 'T').slice(10)); return m ? m[1] + ':' + m[2] : ''; }

/* ------------------------------ HTML ------------------------------ */
function reportHtml_(d, opt) {
  opt = opt || {};
  const ev = d.ev, p = d.pub, att = d.att, fb = d.fb;
  const N = att.length;
  const staff = att.filter(function (a) { return audience_(a.m) === 'staff'; }).length;
  const students = att.filter(function (a) { return audience_(a.m) === 'student'; }).length;
  const internal = staff + students;   // v5.5: srcolleges.org students count as inside the university
  const R = fb.length, avg = R ? fb.reduce(function (s, f) { return s + f.r; }, 0) / R : 0;
  const dist = [0, 0, 0, 0, 0, 0]; fb.forEach(function (f) { dist[f.r]++; });
  const sat = dist[4] + dist[5];
  const pct = function (a, b) { return b ? Math.round(a / b * 100) + '%' : '—'; };
  const img = function (k, h) { return '<img src="data:image/png;base64,' + EMAIL_ASSETS_[k] + '" style="height:' + h + 'px">'; };
  const F = "font-family:Arial,Tahoma,sans-serif;";
  const th = 'style="' + F + 'background:' + RPT_LIGHT + ';color:' + RPT_DARK + ';font-size:11px;font-weight:bold;padding:6px 8px;text-align:right;border:1px solid #e6dff0"';
  const td = 'style="' + F + 'font-size:11px;padding:5px 8px;text-align:right;border:1px solid #eee8f5;vertical-align:top"';
  const h2 = function (ar, en) { return '<p dir="rtl" style="' + F + 'font-size:14px;font-weight:bold;color:' + RPT_DARK + ';margin:16px 0 6px;border-bottom:2px solid ' + RPT_LIGHT + ';padding-bottom:3px">' + ar + ' <span style="font-size:10px;font-weight:normal;color:' + RPT_MUTED + '">' + en + '</span></p>'; };
  const range = fmtArRange_(normDT_(ev.StartDateTime) || ev.StartDateTime, ev.EndDateTime);   // v5.5: tolerant of '9:00'
  const now = Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm');

  const header =
    '<table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse"><tr>' +
      '<td style="text-align:right;padding-bottom:6px;border-bottom:1px solid #e6dff0">' + img('sru', 36) + '</td>' +
      '<td style="text-align:left;padding-bottom:6px;border-bottom:1px solid #e6dff0">' + img('ictd', 36) + '</td></tr></table>' +
    '<table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin-top:8px"><tr>' +
      '<td dir="rtl" style="' + F + 'background:' + RPT_PURPLE + ';color:#ffffff;padding:12px 14px;text-align:right">' +
        '<div style="font-size:10.5px;color:#e4d9f3">منصة تسجيل حضور وإدارة الفعاليات · تقرير الفعالية · <span dir="ltr">Event Report</span></div>' +
        '<div style="font-size:20px;font-weight:bold;margin:2px 0">' + esc_(ev.EventName) + '</div>' +
        '<div style="font-size:11.5px">' + esc_(range) + ' &nbsp;|&nbsp; ' + esc_(ev.Location) + '</div></td></tr>' +
      '<tr><td style="background:' + RPT_BLUE + ';height:4px;font-size:0;line-height:0">&nbsp;</td></tr></table>';
  const footer = '<p dir="rtl" style="' + F + 'font-size:8.5px;color:' + RPT_MUTED + ';margin:14px 0 0;border-top:1px solid #e6dff0;padding-top:4px;text-align:right">' +
    'منصة تسجيل حضور وإدارة الفعاليات · v' + APP_VERSION + ' · رقم الفعالية <span dir="ltr">' + esc_(ev.EventID) + '</span> · أُعدّ في <span dir="ltr">' + now + '</span>' +
    (opt.by ? ' بواسطة <span dir="ltr">' + esc_(opt.by) + '</span>' : '') + '</p>';
  const breakBefore = '<div style="page-break-before:always"></div>';
  const info = function (k, v) { return '<td ' + td.replace('vertical-align:top', 'vertical-align:top;background:' + RPT_BG + ';color:' + RPT_MUTED + ';width:17%') + '>' + k + '</td><td ' + td + '>' + v + '</td>'; };
  const kpi = function (v, l, s) {
    return '<td width="16%" style="' + F + 'background:' + RPT_BG + ';border-top:3px solid ' + RPT_PURPLE + ';padding:7px 8px;text-align:right;vertical-align:top">' +
      '<div style="font-size:18px;font-weight:bold;color:' + RPT_DARK + '">' + v + '</div>' +
      '<div style="font-size:10px;font-weight:bold;color:' + RPT_DARK + '">' + l + '</div><div style="font-size:9px;color:' + RPT_MUTED + '">' + (s || '') + '</div></td>';
  };
  const bar = function (frac, color) {   // nested table bar (renders in the PDF converter)
    const w = Math.max(1, Math.round(frac * 100));
    return '<table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse"><tr>' +
      '<td width="' + w + '%" style="background:' + (color || RPT_PURPLE) + ';height:10px;font-size:0;line-height:0">&nbsp;</td>' +
      (w < 100 ? '<td style="background:' + RPT_LIGHT + ';height:10px;font-size:0;line-height:0">&nbsp;</td>' : '') + '</tr></table>';
  };
  const status = p.status === 'Open' ? 'مفتوحة' : 'مغلقة' + (p.autoClosed || (p.autoCloseMin != null && p.closesAt) ? ' (إغلاق تلقائي)' : '');
  const qr = p.dynamicQr ? 'متغيّر كل ' + (p.qrStep || 60) + ' ثانية' : 'ثابت';

  // ---- page 1: details + summary
  let h = header + h2('بيانات الفعالية', 'Event details') +
    '<table width="100%" cellpadding="0" cellspacing="0" dir="rtl" style="border-collapse:collapse">' +
      '<tr>' + info('الجهة المنظمة', esc_(SRU_ORG_ALIAS_(ev.Organizer) || '—')) + info('راعي الفعالية', esc_(ev.Sponsor || '—')) + '</tr>' +
      '<tr>' + info('المكان', esc_(ev.Location)) + info('الحالة', status) + '</tr>' +
      '<tr>' + info('التاريخ والوقت', esc_(range)) + info('نمط رمز QR', qr) + '</tr></table>' +
    h2('إجمالي الحضور والمؤشرات', 'Summary') +
    '<table width="100%" cellpadding="0" cellspacing="4" dir="rtl" style="border-collapse:separate"><tr>' +
      kpi(N, 'إجمالي الحضور', 'Attendees') + kpi(internal, 'من داخل الجامعة', 'منسوبون ' + staff + ' · طلاب ' + students) + kpi(N - internal, 'من خارج الجامعة', pct(N - internal, N)) +
      kpi(R, 'ردود التقييم', 'الاستجابة ' + pct(R, N)) + kpi(R ? '<span dir="ltr">' + avg.toFixed(2) + ' / 5</span>' : '—', 'متوسط الرضا', 'Satisfaction') +
      kpi(R ? pct(sat, R) : '—', 'راضون (4–5)', 'Satisfied') + '</tr></table>';
  if (N) {
    const bins = {}; att.forEach(function (a) { const t = rptTime_(a.t); if (!t) return; const k = t.slice(0, 3) + String(Math.floor(+t.slice(3) / 10) * 10).padStart(2, '0'); bins[k] = (bins[k] || 0) + 1; });
    const keys = Object.keys(bins).sort(), mx = Math.max.apply(null, keys.map(function (k) { return bins[k]; }));
    const peak = keys.reduce(function (a, k) { return bins[k] > (bins[a] || 0) ? k : a; }, keys[0]);
    h += h2('توقيت تسجيل الحضور', 'Check-ins per 10 minutes') +
      '<table width="100%" cellpadding="0" cellspacing="0" dir="rtl" style="border-collapse:collapse">' + keys.map(function (k) {
        return '<tr><td width="70" style="' + F + 'font-size:10.5px;padding:2px 6px;white-space:nowrap">' + t12_(k) + '</td><td style="padding:2px 4px">' + bar(bins[k] / mx) + '</td><td width="30" style="' + F + 'font-size:10.5px;padding:2px 6px">' + bins[k] + '</td></tr>';
      }).join('') + '</table>' +
      '<p dir="rtl" style="' + F + 'font-size:10px;color:' + RPT_MUTED + ';margin:4px 0 0;text-align:right">أول تسجيل ' + t12_(rptTime_(att[0].t)) + ' · آخر تسجيل ' + t12_(rptTime_(att[N - 1].t)) + ' · ذروة التسجيل ' + t12_(peak) + '</p>';
  }
  if ((p.agenda || []).length) {
    h += h2('برنامج الفعالية', 'Agenda') + '<table width="100%" cellpadding="0" cellspacing="0" dir="rtl" style="border-collapse:collapse"><tr><td ' + th + ' width="130">الوقت</td><td ' + th + '>الفقرة</td><td ' + th + ' width="160">المقدّم</td></tr>' +
      p.agenda.map(function (a) { return '<tr><td ' + td + '>' + (a.from ? t12_(a.from) + (a.to ? ' – ' + t12_(a.to) : '') : '') + '</td><td ' + td + '><b>' + esc_(a.title) + '</b></td><td ' + td + '>' + esc_(a.speaker || '') + '</td></tr>'; }).join('') + '</table>';
  }
  h += footer;

  // ---- evaluation
  if (opt.fb !== false) {
    const cm = fb.filter(function (f) { return String(f.c || '').trim(); });
    const colors = ['', '#ddcdf1', '#ddcdf1', '#9c76cc', '#7446b3', RPT_PURPLE];
    h += breakBefore + header + h2('تقييم الفعالية', 'Evaluation — ' + R + ' ردًا من ' + N + ' (' + pct(R, N) + ')');
    if (!R) h += '<p dir="rtl" style="' + F + 'font-size:12px;color:' + RPT_MUTED + ';text-align:right">لا توجد ردود تقييم لهذه الفعالية بعد.</p>';
    else {
      h += '<table width="100%" cellpadding="0" cellspacing="0" dir="rtl" style="border-collapse:collapse"><tr>' +
        '<td width="28%" style="' + F + 'background:' + RPT_BG + ';border-top:3px solid ' + RPT_PURPLE + ';padding:12px;text-align:center;vertical-align:top">' +
          '<div style="font-size:28px;font-weight:bold;color:' + RPT_DARK + '" dir="ltr">' + avg.toFixed(2) + ' <span style="font-size:13px;color:' + RPT_MUTED + '">/ 5</span></div>' +
          '<div style="font-size:11px;font-weight:bold">متوسط الرضا العام</div><div style="font-size:10px;color:' + RPT_MUTED + '">' + pct(sat, R) + ' راضون أو راضون جدًا</div></td>' +
        '<td style="padding-right:14px;vertical-align:top"><table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse">' +
        [5, 4, 3, 2, 1].map(function (v) {
          return '<tr><td width="120" style="' + F + 'font-size:10.5px;padding:3px 6px;white-space:nowrap">' + v + ' — ' + FB_LABELS[v - 1][0] + '</td><td style="padding:3px 4px">' + bar(dist[v] / R, colors[v]) + '</td><td width="70" style="' + F + 'font-size:10.5px;padding:3px 6px">' + dist[v] + ' (' + pct(dist[v], R) + ')</td></tr>';
        }).join('') + '</table></td></tr></table>' +
        '<p dir="rtl" style="' + F + 'font-size:10px;color:' + RPT_MUTED + ';margin:6px 0 0;text-align:right">السؤال: «' + FB_QUESTION_AR + '» — مقياس ليكرت من 1 إلى 5.</p>';
    }
    h += h2('المقترحات والملاحظات', 'Suggestions (' + cm.length + ')') +
      (cm.length ? cm.map(function (f) {
        return '<table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin-bottom:5px"><tr><td width="3" style="background:' + RPT_BLUE + ';font-size:0">&nbsp;</td>' +
          '<td dir="rtl" style="' + F + 'background:' + RPT_BG + ';padding:6px 10px;font-size:11.5px;text-align:right">' + esc_(f.c) + '</td></tr></table>';
      }).join('') + '<p dir="rtl" style="' + F + 'font-size:10px;color:' + RPT_MUTED + ';text-align:right">تُعرض المقترحات دون أسماء أصحابها.</p>'
        : '<p dir="rtl" style="' + F + 'font-size:11.5px;color:' + RPT_MUTED + ';text-align:right">لا توجد مقترحات مكتوبة.</p>') + footer;
  }

  // ---- attendance list
  if (opt.att !== false) {
    const mask = function (m) { if (!opt.mask) return m; const i = m.indexOf('@'); return i > 1 ? m.charAt(0) + '•••' + m.slice(i) : '•••' + m.slice(i); };
    h += breakBefore + header + h2('تقرير الحضور', 'Attendance list — ' + N) +
      (N ? '<table width="100%" cellpadding="0" cellspacing="0" dir="rtl" style="border-collapse:collapse"><tr><td ' + th + ' width="28">#</td><td ' + th + '>الاسم</td><td ' + th + '>البريد الإلكتروني</td><td ' + th + ' width="50">الفئة</td><td ' + th + ' width="70">وقت التسجيل</td><td ' + th + ' width="55">بريد الشكر</td></tr>' +
        att.map(function (a, i) {
          return '<tr><td ' + td + '>' + (i + 1) + '</td><td ' + td + '>' + esc_(a.n) + '</td><td ' + td.replace('text-align:right', 'text-align:left') + ' dir="ltr">' + esc_(mask(a.m)) + '</td>' +
            '<td ' + td + '>' + AUDIENCE_AR[audience_(a.m)] + '</td><td ' + td + '>' + t12_(rptTime_(a.t)) + '</td><td ' + td.replace('text-align:right', 'text-align:center') + '>' + (a.s === 'Yes' ? '✓' : '—') + '</td></tr>';
        }).join('') + '</table>' +
        '<p dir="rtl" style="' + F + 'font-size:10px;color:' + RPT_MUTED + ';margin:6px 0 0;text-align:right">إجمالي الحضور: ' + N + ' · أُرسل بريد الشكر إلى ' + att.filter(function (a) { return a.s === 'Yes'; }).length + ' مشاركًا' + (opt.mask ? ' · البريد الإلكتروني مخفي جزئيًا' : '') + '</p>'
        : '<p dir="rtl" style="' + F + 'font-size:11.5px;color:' + RPT_MUTED + ';text-align:right">لا يوجد حضور مسجّل.</p>') + footer;
  }
  return '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><style>@page{size:A4;margin:12mm}body{margin:0;color:#241436}</style></head><body dir="rtl">' + h + '</body></html>';
}

function SRU_ORG_ALIAS_(v) { v = String(v || '').trim(); return v === 'الإدارة التنفيذية للاتصال وتقنية المعلومات' ? 'الإدارة التنفيذية للاتصالات وتقنية المعلومات' : v; }

function reportBlob_(d, opt) {
  const html = reportHtml_(d, opt);
  return Utilities.newBlob(html, 'text/html', 'report.html').getAs('application/pdf').setName('Event_Report_' + d.ev.EventID + '.pdf');
}

/* ------------------------------ actions ------------------------------ */
function reportOpts_(b, user) { return { fb: b.fb !== false, att: b.att !== false, mask: !!b.mask, by: user && user.email }; }

/** Admin: PDF (base64) for download, or the HTML for the on-screen preview. */
function reportPdf_(b, user) {
  const d = reportData_(b.id);
  const opt = reportOpts_(b, user);
  if (b.preview) return { ok: true, html: reportHtml_(d, opt) };
  const blob = reportBlob_(d, opt);
  return { ok: true, name: blob.getName(), base64: Utilities.base64Encode(blob.getBytes()),
    pages: { attendees: d.att.length, responses: d.fb.length } };
}

/** Admin: e-mail the PDF to the given addresses (from MAIL_FROM), one message per recipient; logged in MailLog. */
function sendReport_(user, b) {
  const to = (Array.isArray(b.to) ? b.to : String(b.to || '').split(/[,;\s]+/))
    .map(function (x) { return String(x || '').trim().toLowerCase(); })
    .filter(function (x, i, a) { return x && a.indexOf(x) === i; });
  if (!to.length) throw new Error('أدخل بريدًا إلكترونيًا واحدًا على الأقل | Enter at least one e-mail');
  if (to.length > RPT_MAX_TO) throw new Error('الحد الأقصى ' + RPT_MAX_TO + ' مستلمًا في المرة الواحدة');
  const bad = to.filter(function (x) { return !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(x); });
  if (bad.length) throw new Error('بريد غير صحيح: ' + bad.join('، '));
  if (MailApp.getRemainingDailyQuota() < to.length) throw new Error('رصيد الإرسال اليومي غير كافٍ');

  const d = reportData_(b.id), ev = d.ev;
  const blob = reportBlob_(d, reportOpts_(b, user));
  const subject = clean_(b.subject, 200) || ('تقرير فعالية «' + ev.EventName + '»');
  const message = String(b.message || '').slice(0, 3000) ||
    'السادة الكرام،\nتجدون مرفقًا تقرير فعالية «{event}».\nمع خالص التحية،';
  const inner = messageHtml_(message, ev, '') +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:12px;border:1px solid #e6dff0;border-collapse:collapse"><tr>' +
    '<td width="46" style="background:' + RPT_PURPLE + ';color:#ffffff;font-family:' + FONT_ + ';font-weight:bold;font-size:12px;text-align:center;padding:10px 0">PDF</td>' +
    '<td dir="rtl" style="font-family:' + FONT_ + ';font-size:13px;color:#241436;padding:8px 12px;text-align:right">التقرير مرفق بهذه الرسالة · <span dir="ltr">' + esc_(blob.getName()) + '</span><br>' +
    '<span style="color:#6b5a80;font-size:12px">الحضور: ' + d.att.length + ' · ردود التقييم: ' + d.fb.length + '</span></td></tr></table>';
  const html = emailShell_(ev, inner, { kicker: 'تقرير الفعالية · <span dir="ltr" style="white-space:nowrap">Event report</span>' });
  let sent = 0; const failed = [];
  to.forEach(function (addr) {
    try {
      sendMail_({ to: addr, subject: subject, htmlBody: html, inlineImages: emailImages_(['sru', 'ictd', 'itoc', 'mark']),
        attachments: [blob], body: subject + '\n' + ev.EventName + '\n(PDF attached)' });
      sent++;
    } catch (e) { failed.push(addr + ' (' + String(e.message || e).slice(0, 60) + ')'); }
  });
  try { sheet_(SH_LOG).appendRow([now_(), ev.EventID, subject, to.join(', '), sent, failed.length, 'PDF report by ' + user.email + (b.mask ? ' · e-mails hidden' : '')]); } catch (e) {}
  return { ok: true, sent: sent, failed: failed, remaining: MailApp.getRemainingDailyQuota() };
}
