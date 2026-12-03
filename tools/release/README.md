# الإصدار التلقائي · Automatic release (v5.4)

> الملف الوحيد داخل `.github` هو `.github/workflows/deploy.yml` — يُنشأ من GitHub مباشرة (Add file ▸ Create new file) لأن رفع المجلدات بالسحب يتجاهل المجلدات التي تبدأ بنقطة. باقي السكربتات هنا في `tools/release/`.

كل رفع (push) إلى الفرع `main` يغيّر ملفات المنصة يشغّل **Actions ▸ Release to Apps Script**:

| # | الخطوة |
|---|--------|
| 1 | رقم إصدار جديد (5.3 → 5.4 … 5.9 → 6.0) في كل الصفحات + سجل في `CHANGELOG.md` |
| 2 | رفع `apps-script/` إلى Apps Script وتحديث **النشرين** (الزوار Anyone · الإدارة SRU) — الروابط ورموز QR لا تتغير |
| 3 | فحص مباشر: رابط الزوار يجب أن يعيد الإصدار الجديد، ويُضاف صف في تبويب **Releases** في Google Sheet |
| 4 | حفظ رقم الإصدار الجديد في المستودع تلقائيًا (فتتحدّث صفحات GitHub Pages) |

- الأسرار المطلوبة: `CLASPRC_JSON` (محتوى ملف ‎`~/.clasprc.json` بعد `clasp login`) و`SCRIPT_ID`.
- معرّفا النشرين مكتوبان في `.github/workflows/deploy.yml` (السر `DEPLOYMENT_ID` غير مستخدم).
- تشغيل يدوي: Actions ▸ Release to Apps Script ▸ **Run workflow** (يمكن كتابة ملاحظة أو فرض رقم إصدار).
- لتجاوز الإصدار في رفعٍ ما: اكتب `[skip release]` في رسالة الـ commit.
- عند الفشل يظهر ❌ مع سبب واضح في صفحة التشغيل، ولا يُحفظ رقم الإصدار.
