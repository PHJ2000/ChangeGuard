# Why a tested rollback does not automatically lower a risk score

[العربية](#العربية) · [Open the working example](https://ageeeely-moon.github.io/ChangeGuard/#demo) · [Review the scoring code](risk.js)

Imagine a database change that affects several teams. Someone has written down how to switch back, but no one has tried the procedure. Later, an engineer tests the switch and checks the resulting reports. What should change on the review screen?

One thing is certain. The rollback test is no longer outstanding. The effect on risk takes another judgment. A successful rollback may shorten an outage without making the original deployment any less likely to fail. Automatically subtracting points from both impact and likelihood would count a benefit twice.

## Four answers, two ratings

ChangeGuard uses an illustrative five-level scale. Reviewers can choose their ratings directly or use four questions. The example below is fictional.

| Question | Rating | Reason |
| --- | ---: | --- |
| How wide is the scope? | 4 | Several teams use the reports. |
| How disruptive would failure be? | 3 | Some reports would be unavailable. |
| How complex is the rollout? | 3 | Several dependencies need coordination. |
| How often have similar changes failed? | 2 | Failures have been uncommon. |

The guided rule takes the higher rating in each pair. A low frequency of past failures cannot mask a complex deployment. The trade-off is that one high input can dominate the result. A reviewer should challenge that input before accepting the suggestion.

```js
const impact = Math.max(4, 3);
const likelihood = Math.max(3, 2);
const initial = impact * likelihood; // 12
```

The bands are 1–4 low, 5–9 moderate, 10–16 high and 17–25 critical. These are example thresholds on ordinal scales. A score of 12 does not imply a twelve percent probability or twice the expected loss of a score of 6.

## What evidence would change the rating?

Suppose the engineer also isolates a pilot group, verifies data integrity after restoration and measures recovery time. The reviewer now judges that failure would have a minor impact (2). The deployment still has several dependencies, so likelihood stays at 3. Residual risk is 2 × 3 = 6. A checklist-only policy might have missed that the change in scope, not just a tick in the interface, supported the reassessment.

To reproduce it in the app, choose **Assessment → Load example**, leave the initial score at 12, add the fictional pilot evidence and select 2 and 3 in the residual fields. Try changing the rollback text after marking it tested. The revised procedure requires a new check.

Three cases are particularly easy to misread.

- A missing residual assessment is **unrated**. Never turn it into zero.
- A lower residual estimate does not convert an initially high-risk change into a pre-authorized standard change.
- Emergency review takes priority over the score. A low score cannot remove that escalation.

## Check the denominator

Open the eight-change demo. Six records have residual ratings. Two of those six remain high or critical, and two other changes have no residual rating. Reporting only “two out of eight” would hide the gap in coverage. Filter for unrated records first and agree on what evidence is missing.

[Join the review discussion](https://github.com/ageeeely-moon/ChangeGuard/discussions/17) with a fictional scenario. Do not share actual tickets, logs or identifying details.

## العربية

### لماذا لا ينخفض التقييم تلقائيًا بعد اختبار التراجع؟

تخيّل أن عدة فرق تعتمد على قاعدة بيانات للتقارير. كتب الفريق خطوات العودة إلى الإصدار السابق، ثم جرّبها وتحقق من صحة المخرجات. اكتمل اختبار التراجع، لكن نجاحه لا يثبت أن احتمال فشل الترقية نفسها انخفض. قد يقتصر أثر الاختبار على تقليل مدة الانقطاع.

### من أربعة أسئلة إلى درجتين

في مثال افتراضي، حصل نطاق التأثر على ٤ لأن التقارير تخدم فرقًا متعددة، وحجم التعطل على ٣ لأن بعض التقارير قد يتوقف. يأخذ الاستبيان الدرجة الأعلى، فيصبح الأثر ٤. وإذا كان التعقيد ٣ وتكرار الفشل ٢ فالاحتمالية ٣. الدرجة الأولية هي ٤ × ٣ = ١٢، أي مرتفعة وفق السياسة التجريبية.

هذا الأسلوب يجعل العامل الأعلى ظاهرًا، لكنه قد يعطي وزنًا كبيرًا لتقدير واحد غير دقيق. راجع مبررات الإجابات قبل اعتمادها. الدرجة ١٢ لا تعني أن احتمال الفشل ١٢٪، ولا أن الخسارة المتوقعة ضعف خسارة تغيير درجته ٦.

### ما الذي يبرر إعادة التقدير؟

افترض أن الفريق حصر التجربة في مجموعة صغيرة، وقاس زمن الاستعادة وتحقق من سلامة البيانات. قدّر المراجع أن الأثر أصبح ٢. بقيت الاعتماديات نفسها فظلت الاحتمالية ٣. أصبحت المخاطر المتبقية ٢ × ٣ = ٦. يبقى التغيير خاضعًا للمراجعة لأن درجته الأولية كانت مرتفعة.

جرّب ذلك من **التقييم ← تحميل مثال**. أضف وصف الضوابط الافتراضية وحدد الدرجتين ٢ و٣. بعد التأشير على اختبار التراجع، عدّل نص الخطة ولاحظ أن التطبيق يطلب التحقق منها مجددًا.

في [اللوحة التجريبية](https://ageeeely-moon.github.io/ChangeGuard/#demo) شمل التقييم المتبقي ستة تغييرات من أصل ثمانية. بقي تغييران من الستة في المستوى المرتفع أو الحرج، ولم يُقيَّم تغييران آخران. عند عرض النتائج على اللجنة، اذكر عدد التقييمات المكتملة إلى جانب عدد الحالات المرتفعة، وحدد الدليل الناقص لكل حالة غير مقيّمة.

هذه آلية توضيحية لا تمنح موافقة تنفيذ. للتغييرات الطارئة أولوية التصعيد مهما كانت الدرجة.

---

Written with AI assistance. Examples use the public ChangeGuard demonstration and fictional scenarios. أُعدّ المقال بمساعدة الذكاء الاصطناعي، وجميع الأمثلة افتراضية.
