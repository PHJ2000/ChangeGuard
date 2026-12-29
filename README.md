<p align="center"><img src="assets/changeguard.png" width="104" alt="ChangeGuard shield"></p>

<h1 align="center">ChangeGuard</h1>

<p align="center">IT change risk assessment in English and Arabic<br>تقييم مخاطر التغييرات التقنية بالعربية والإنجليزية</p>

<p align="center"><a href="https://ageeeely-moon.github.io/ChangeGuard/#demo"><strong>Open the demo</strong></a> · <a href="#العربية">العربية</a> · <a href="CONTRIBUTING.md">Contribute</a> · <a href="SECURITY.md">Security</a> · <a href="LICENSE">MIT license</a></p>

[![ChangeGuard checks](https://github.com/ageeeely-moon/ChangeGuard/actions/workflows/checks.yml/badge.svg)](https://github.com/ageeeely-moon/ChangeGuard/actions/workflows/checks.yml)

[60-second tour · جولة في دقيقة](https://ageeeely-moon.github.io/ChangeGuard/start/) · [Scoring walkthrough · آلية التقييم](SCORING.md) · [Roadmap · خارطة الطريق](ROADMAP.md) · [Discussion · النقاش](https://github.com/ageeeely-moon/ChangeGuard/discussions/17)

[User guide · دليل الاستخدام](GUIDE.md) · [Local API](API.md)

Review changes as a portfolio or one at a time. Compare initial and residual risk, identify missing controls and print an agenda for the change advisory board. ChangeGuard runs in your browser without an account or a build step. Use fictional data only.

![Risk dashboard showing eight fictional changes and outstanding checks](assets/dashboard-en.jpg)

## What to try in v2.0

| Task | Where to start |
| --- | --- |
| Review a fictional portfolio | Dashboard → Explore demo. Filter the eight sample changes without modifying your register. |
| Calculate initial risk | Assessment → Calculate from four questions → Apply rating. |
| Record residual risk | Describe controls and rate both dimensions again. Unrated records remain visible. |
| Bring in an existing workbook | Register → Import Excel → Download example template. Review counts and fix errors before saving. |
| Prepare a meeting | Filter the dashboard or register and choose CAB report. Print or choose Save as PDF. |

Saved v1 records work in the same browser. Version 1 exports in both languages are accepted. See the [import rules](GUIDE.md#import-excel) before editing a template.

## Try a review in one minute

1. Choose **Assessment → Load example**. The fictional reporting database upgrade has impact 4 and likelihood 3. Its score is 12 (high).
2. Notice the open rollback test. Tick **Rollback tested** to close it, then edit the rollback text. The check resets because the revised steps need verification.
3. Select impact 2 and likelihood 2 on the matrix. Select the pre-authorized procedure. The proposed type becomes Standard. Mark the change as an emergency to see the override.
4. Save the assessment. Open **Register** to filter records and export the visible rows to Excel. **PDF** opens the browser print dialog for one assessment. Choose Save as PDF.

## Sample policy

Score = impact × likelihood, using integer levels 1–5. The resulting bands are illustrative, not a measured probability or an industry standard.

| Score | Risk |
| --- | --- |
| 1–4 | Low |
| 5–9 | Moderate |
| 10–16 | High |
| 17–25 | Critical |

The emergency flag takes precedence and suggests an emergency change advisory board (ECAB) review. A matching pre-authorized procedure and low initial risk suggest Standard unless a recorded residual score exceeds low risk. The remaining cases suggest Normal and a change advisory board (CAB) review. The four checks cover implementation testing, rollback instructions, rollback testing and stakeholder notification. They do not reduce the score. The app records self-reported checks and never grants approval. The same bands apply to residual ratings. A missing residual score is not zero.

## Data and limits

Use fictional data. The app keeps saved records in browser local storage, without encryption, authentication or synchronization. Clearing site data can remove them. Other scripts on the same origin may have access, including other projects on the same GitHub Pages host. The hosting service receives ordinary page requests. No assessment upload, analytics or external script is built in. Excel files and printed reports may contain all entered fields. This tool is unsuitable for sensitive operational records or audit evidence.

## Run and contribute

Download the source and open `index.html`, or serve the folder with `python3 -m http.server 8000 --bind 127.0.0.1` and visit http://127.0.0.1:8000. Local file storage varies by browser. Run `node test.js` with Node.js 22+ to test the policy. Run `node --test tests/api.test.js` to check the optional local service. Run `python3 tests/browser.py` with Chrome installed for the browser checks. Edit `risk.js` and the matching labels, legend and tests together when changing thresholds.

See [the contributor guide](CONTRIBUTING.md) for the test setup and [the security policy](SECURITY.md) for private reports. Issues and pull requests are welcome. Include a fictional example, expected and observed results, browser and language. Test both directions, keyboard navigation, exports and the matrix before submitting. Never include real infrastructure details.

## العربية

![لوحة المخاطر لثمانية تغييرات افتراضية وحالة الضوابط](assets/dashboard-ar.jpg)

من **المؤشرات** اختر **استعراض مثال** لمراجعة ثمانية تغييرات افتراضية. صفِّ القائمة ثم اختر **تقرير CAB** لطباعة جدول أعمال اللجنة. من **السجل** يمكنك استيراد ملفات Excel بعد المعاينة. تدعم النسخة الجديدة ملفات الإصدار الأول ولا تحذف السجلات القديمة.

يحتوي [دليل الاستخدام](GUIDE.md#العربية) على شرح التقييم بالاستبيان والمخاطر المتبقية والاستيراد. تتوفر [واجهة محلية اختيارية](API.md#العربية) للمطورين.

[جرّب التطبيق](https://ageeeely-moon.github.io/ChangeGuard/) واختر **العربية**، ثم **التقييم** و**تحميل مثال**. ستحصل على تقييم لترقية افتراضية بدرجة 12 من 25. راجع خطة التراجع وأكّد اختبارها، ثم عدّل الخطة لتلاحظ أن التحقق يحتاج إلى إعادة.

التقييم حاصل ضرب الأثر في الاحتمالية. النتيجة من 1 إلى 4 منخفضة، ومن 5 إلى 9 متوسطة، ومن 10 إلى 16 مرتفعة، وما فوق ذلك حرجة. للتغيير الطارئ الأولوية. يتطلب التصنيف القياسي إجراءً معتمدًا مسبقًا ومخاطر أولية منخفضة وألا تتجاوز المخاطر المتبقية المستوى المنخفض عند تقييمها. بقية الحالات تُصنَّف كتغيير عادي. هذه سياسة تجريبية ولا يصدر التطبيق موافقات.

تُحفظ التقييمات في المتصفح محليًا دون تشفير أو مزامنة. استخدم بيانات افتراضية فقط. من السجل يمكنك تصفية النتائج وتصديرها إلى Excel. لطباعة تقييم واحد اختر PDF ثم الحفظ بصيغة PDF من نافذة الطباعة.

للمشاركة راجع [دليل المساهمة](CONTRIBUTING.md) و[سياسة الإبلاغ الأمني](SECURITY.md).
