# ChangeGuard

[Try the demo](https://ageeeely-moon.github.io/ChangeGuard/) · [العربية](#العربية) · [MIT license](LICENSE)

A small, bilingual workbench for reviewing IT changes. Choose impact and likelihood, check whether the rollback procedure was tested, and see which questions remain before a change review. No build step, external libraries or account required.

## Try a review in one minute

1. Choose **Load example**. The fictional reporting database upgrade has impact 4 and likelihood 3. Its score is 12 (high).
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

The emergency flag takes precedence and suggests an emergency change advisory board (ECAB) review. A matching pre-authorized procedure and low risk suggest Standard. The remaining cases suggest Normal and a change advisory board (CAB) review. The four checks cover implementation testing, rollback instructions, rollback testing and stakeholder notification. They do not reduce the score. The app records self-reported checks and never grants approval.

## Data and limits

Use fictional data. The app keeps saved records in browser local storage, without encryption, authentication or synchronization. Clearing site data can remove them. Other scripts on the same origin may have access, including other projects on the same GitHub Pages host. The hosting service receives ordinary page requests. No assessment upload, analytics or external script is built in. Excel files and printed reports may contain all entered fields. This prototype is unsuitable for sensitive operational records or audit evidence.

## Run and contribute

Download the source and open `index.html`, or serve the folder with `python3 -m http.server 8000 --bind 127.0.0.1` and visit http://127.0.0.1:8000. Local file storage varies by browser. Run `node test.js` with Node.js 18+ to test the policy. Edit `risk.js` and the matching labels, legend and tests together when changing thresholds.

Issues and pull requests are welcome. Include a fictional example, expected and observed results, browser and language. Test both directions, keyboard navigation, exports and the matrix before submitting. Never include real infrastructure details.

## العربية

[جرّب التطبيق](https://ageeeely-moon.github.io/ChangeGuard/) واختر **العربية**، ثم **تحميل مثال**. ستحصل على تقييم لترقية افتراضية بدرجة 12 من 25. راجع خطة التراجع وأكّد اختبارها، ثم عدّل الخطة لتلاحظ أن التحقق يحتاج إلى إعادة.

التقييم حاصل ضرب الأثر في الاحتمالية. النتيجة من 1 إلى 4 منخفضة، ومن 5 إلى 9 متوسطة، ومن 10 إلى 16 مرتفعة، وما فوق ذلك حرجة. للتغيير الطارئ الأولوية. يتطلب التصنيف القياسي إجراءً معتمدًا مسبقًا ومخاطر منخفضة. بقية الحالات تُصنَّف كتغيير عادي. هذه سياسة تجريبية ولا يصدر التطبيق موافقات.

تُحفظ التقييمات في المتصفح محليًا دون تشفير أو مزامنة. استخدم بيانات افتراضية فقط. من السجل يمكنك تصفية النتائج وتصديرها إلى Excel. لطباعة تقييم واحد اختر PDF ثم الحفظ بصيغة PDF من نافذة الطباعة.
