# ChangeGuard 2.0

[Open the application](https://ageeeely-moon.github.io/ChangeGuard/) · [العربية](#العربية)

## Review a portfolio

Open **Dashboard → Explore demo** to view eight fictional records. These are calculated in memory and kept apart from the register. Opening one and explicitly saving it creates a local record marked as an example. **My records** returns to your register data.

The initial risk, change type and follow-up filters work together. Counts, the risk ring, the control chart, the queue and the CAB report use the same selection. A single change can lack several controls. The open-checks card counts affected changes once. The chart counts each missing control separately. The residual card counts high **and** critical results among rated records. An unrated change is never counted as low.

Choose **CAB report** to print the filtered agenda or save a PDF through your browser. Emergency changes are listed first and still need immediate escalation. The report includes the owner, service, review path, initial and residual risk, control evidence, rollback instructions, gaps and space to record decisions. It does not store decisions. The register has a separate CAB report using the current search and risk filter.

## Score one change

Choose **Assessment** or **New assessment**. Set impact and likelihood directly or open **Calculate from four questions**. All four responses are on a 1–5 scale.

| Measure | How the suggestion is calculated |
| --- | --- |
| Impact | Higher of affected scope and service disruption |
| Likelihood | Higher of rollout complexity and observed failure frequency |
| Initial score | Impact × likelihood |

Select **Apply rating** to use the suggestion. Manual changes to the matrix or rating fields override the guided result. The rule is a transparent example, not a statistical estimate.

For an optional residual assessment, enter the actual controls and supporting evidence. Re-estimate impact and likelihood under those controls. The residual score is their product. Without all three fields the app requires completion or clearing the partial assessment before saving. Revisit the estimates if the plan changes. Low residual risk never downgrades a high initial score to Standard. A higher residual band can prevent Standard handling.

## Import Excel

Open **Register → Import Excel → Download example template**. The sample row is fictional. Replace it with your own fictional values, including the example flag. Keep one worksheet in XLSX format. The first nonempty row contains the headers. The minimum is **Change title**, **Impact**, **Likelihood**. The rating columns take integers from 1 to 5. Use Yes/No, true/false or 1/0 for checkboxes. Arabic headers and نعم/لا are supported. Column order does not matter.

- Use a current browser with deflate support. The importer supports one standard worksheet at xl/worksheets/sheet1.xml, up to 1,000 records, 100 columns, 5 MiB per file and 8 MiB per decoded XML part. Very large inputs can exceed local storage capacity.
- No formulas, macros, passwords or linked workbooks. Paste calculated values first. Cached scores, routes and timestamps are ignored. Imports receive new local IDs and timestamps.
- To change a guided score manually in Excel, clear the Guided ratings column. Clear both residual fields and control evidence to represent an unassessed change.
- Preview the counts and first ten new rows. Resolve every reported error before importing. Exact duplicates of the assessment inputs are skipped, including duplicates in the sheet. Edited rows are additions and never overwrite existing records.
- Version 1 records remain in the same browser storage. Their residual risk starts as unrated. Version 1 exports work in either language. Back up your register before clearing site data.

## العربية

من **المؤشرات** اختر **استعراض مثال** لمراجعة ثمانية تغييرات افتراضية. تبقى هذه البيانات منفصلة عن سجلك. إذا فتحت مثالًا وحفظته بنفسك فسيُضاف إلى السجل. اختر **سجلاتي** للعودة. يمكنك التصفية حسب الخطر الأولي ونوع التغيير وحالة المتابعة. يعرض الرسم عدد التغييرات التي ينقصها كل ضابط، وقد يظهر التغيير نفسه في أكثر من ضابط.

اختر **تقرير CAB** لطباعة القائمة المصفّاة أو حفظها بصيغة PDF. تظهر الطوارئ أولًا. يتضمن التقرير خانة للقرار والمراجع والتاريخ، ولا يحفظ التطبيق قرارات اللجنة. يمكنك أيضًا استخدام البحث في السجل لإصدار تقرير لمجموعة محددة.

من **التقييم** اختر **احسب المخاطر من أربعة أسئلة**. الأثر هو الأعلى بين النطاق والتعطل. الاحتمالية هي الأعلى بين التعقيد وتكرار الفشل. اضغط **اعتماد الدرجات** لتطبيق الاقتراح. هذه قاعدة تجريبية يمكن تعديل درجاتها من المصفوفة. للمخاطر المتبقية اكتب وصف الضوابط والأدلة ثم أعد تقدير الأثر والاحتمالية. لا تُحسب السجلات غير المقيّمة ضمن المخاطر المنخفضة.

للاستيراد افتح **السجل ← استيراد Excel ← تنزيل نموذج بمثال**. استبدل صف المثال ببيانات افتراضية. الأعمدة الإلزامية هي **عنوان التغيير** و**الأثر** و**الاحتمالية**. الدرجات أعداد صحيحة من 1 إلى 5. استخدم نعم أو لا لحقول التحقق. يجب أن يحتوي ملف XLSX على ورقة واحدة بلا صيغ أو وحدات ماكرو، بحد أقصى 1000 سجل و5 ميغابايت. تظهر أول عشرة سجلات جديدة في المعاينة. صحّح الأخطاء ثم أكّد الاستيراد. لا تُستبدل السجلات السابقة. تُتجاهل التكرارات المطابقة وتُضاف الصفوف المعدّلة كسجلات جديدة.

تبقى سجلات الإصدار الأول محفوظة محليًا على المتصفح نفسه، وتظهر المخاطر المتبقية فيها كغير مقيّمة إلى أن تُدخل بياناتها.
