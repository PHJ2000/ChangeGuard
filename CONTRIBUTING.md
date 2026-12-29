# Contributing to ChangeGuard

[العربية](#العربية) · [Try the app](https://ageeeely-moon.github.io/ChangeGuard/) · [Report a functional issue](https://github.com/ageeeely-moon/ChangeGuard/issues/new)

Start with a specific review scenario. A clear example of a confusing label, an accessibility problem or a missing test is useful even without code. Use fictional services and people. For a security concern, follow [SECURITY.md](SECURITY.md).

## Reproduce a change locally

Fork the repository, clone your fork and create a branch for one change. From its root, run the following command and open http://127.0.0.1:8000 in a browser.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

| File | Responsibility |
| --- | --- |
| `risk.js` | Scoring, classification and readiness rules |
| `app.js` | Arabic and English copy, rendering, register and print report |
| `excel.js` and `import.js` | Local XLSX export, validation and preview |
| `portfolio.js` | Guided inputs, residual risk, dashboard and CAB agenda |
| `api.js` | Optional local Node.js integration |
| `index.html` and `style.css` | Page structure and layout |
| `test.js` and `tests/` | Policy tests and browser scenarios |

## Verify the result

Run `node test.js` with Node.js 22+ and run `node --test tests/api.test.js`. Use `python3 tests/browser.py` with Python 3.10+ and Chrome or Chromium on PATH. The browser test creates a temporary site and a fresh profile, and checks the print markup without sending a print job. GitHub Actions runs these checks on pull requests and pushes to main.

- For a rule change, include an example with the old and new result. Keep the matrix legend, tests and both languages consistent.
- For interface changes, check right-to-left layout, narrow screens, visible keyboard focus and a full assessment using only the keyboard.
- For exports, reopen a sample workbook and preview a report in the browser print dialog. Check Arabic text and multiline rollback steps.
- Explain the problem, edits and tests in the pull request. Attach only screenshots of fictional data. Keep unrelated changes separate.

Contributions are distributed under the project's [MIT license](LICENSE).

## العربية

ابدأ بمثال افتراضي يوضح السلوك الحالي والنتيجة المتوقعة. اذكر لغة الواجهة والمتصفح وخطوات إعادة المشكلة. لا تنشر بيانات جهة العمل أو نسخًا من تذاكر فعلية. للملاحظات الأمنية اتبع [سياسة الأمان](SECURITY.md).

شغّل الاختبارات المذكورة أعلاه. راجع العربية والإنجليزية واتجاه النص على شاشات مختلفة، وتحقّق من التصدير إذا تغيّرت التقارير. اشرح في طلب الدمج المشكلة والحل ونتائج الاختبار. تخضع المساهمات لرخصة MIT.
