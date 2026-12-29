# Local assessment API

The static website works independently. The optional service runs only when you start it locally with Node.js 22 or later. It stores no records and does not read your browser register. Use fictional test data. Keep the service on the loopback interface. It has no user authentication and is not intended for public hosting.

Run `node api.js` from the project directory. From another terminal run the following request.

```sh
curl http://127.0.0.1:8787/v2/assess -H 'Content-Type: application/json' -d '{"answers":[4,2,3,1],"tested":true,"rollback":"Revert pilot","controls":"Trial group","afterImpact":2,"afterLikelihood":2}'
```

```json
{
  "impact": 4,
  "likelihood": 3,
  "initial": {"score": 12, "level": "high"},
  "residual": {"score": 4, "level": "low"},
  "classification": "normal",
  "openChecks": ["verify", "notify"],
  "advisory": true
}
```

**POST /v2/assess** accepts one JSON object up to 32 KiB. Use numeric `impact` and `likelihood` or an `answers` array of four integers in the order scope, disruption, complexity, failure frequency. All ratings are integers from 1 to 5. If both forms are supplied they must agree. Optional flags are `standard`, `emergency`, `tested`, `verified` and `notified`. Supply the rollback procedure as `rollback`. Residual evaluation requires `controls`, `afterImpact` and `afterLikelihood` together. Omit all three for a null residual result.

Invalid input returns 400. Browser-origin requests are rejected with 403. Use a local command-line client. Other responses include 405 for a wrong method, 413 for oversized input and 415 for a wrong media type. Stop with Ctrl+C.

For in-process use, call the same validator without starting an HTTP server.

```js
const {evaluate} = require('./api.js');
const result = evaluate({impact: 3, likelihood: 2});
console.log(result.initial.score); // 6
```

Run `node --test tests/api.test.js` for the integration tests.

## العربية

هذه واجهة اختيارية تعمل على جهازك فقط. شغّل `node api.js` باستخدام Node.js 22 أو أحدث ثم نفّذ الطلب الموضح أعلاه من نافذة طرفية ثانية. لا يتصل بها الموقع العام ولا تقرأ السجلات المحفوظة في المتصفح. لا تنشرها على شبكة عامة. استخدم بيانات افتراضية وأوقف التشغيل باستخدام Ctrl+C.
