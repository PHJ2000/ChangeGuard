# Security policy

## Scope

Review the latest version on the main branch and the latest release. Older snapshots have no separate maintenance branch. ChangeGuard is a demonstration for fictional data. It does not implement authentication, access control, encrypted storage, audit trails or change authorization.

## Reporting a concern

1. Check the repository's [Security tab](https://github.com/ageeeely-moon/ChangeGuard/security). If **Report a vulnerability** is available, use the private form.
2. If no private form is available, open an issue titled **Private reporting channel requested**. Include only the request for a private channel. Wait for the maintainer to arrange one before sharing details.
3. In private, describe the affected version, browser, expected behavior and impact with a minimal fictional example. Remove credentials, real records, screenshots containing identifiers and personal details.

Do not post sensitive details in public issues, commits or pull requests. There is no guaranteed response time.

## Handling records

- Local storage is shared by applications on the same origin. A second project hosted under the same GitHub Pages account may be able to read it. Avoid shared devices.
- Deleting a local record does not delete downloaded spreadsheets, saved PDFs, browser backups or printed copies.
- Use the built-in fictional example for demonstrations. Do not enter production hostnames, confidential incident details or access credentials.

## الإبلاغ عن مشكلة أمنية

استخدم نموذج الإبلاغ الخاص في تبويب الأمان إن كان متاحًا. إذا لم يظهر، افتح طلبًا عامًا بعنوان **Private reporting channel requested** فقط، وانتظر توفير وسيلة خاصة قبل مشاركة التفاصيل. لا ترفق بيانات حقيقية أو مستندات داخلية أو معلومات دخول.

التخزين محلي وغير مشفّر. قد تشترك تطبيقات أخرى منشورة على النطاق نفسه في الوصول إليه. حذف السجل من التطبيق لا يحذف ملفات Excel أو PDF التي صدّرتها سابقًا.

## Version 2 integrations

Review only trusted, fictional XLSX exports. Files are read locally. Import does not run formulas, follow remote relationships or change existing rows. Preview is not a guarantee that an assessment is accurate. Check all entries before a meeting. CAB printouts may include full control notes and rollback plans.

The optional development API is separate from the website. It listens on loopback, has no user authentication and accepts JSON from local tools. Do not proxy it to a public address. See [API.md](API.md).
