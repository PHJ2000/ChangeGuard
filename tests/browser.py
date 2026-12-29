"""Run against a disposable localhost origin and browser profile. No user data."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import shutil
import base64
import io
import zipfile
import subprocess
import tempfile
import threading

root = Path(__file__).resolve().parent.parent
chrome = shutil.which("google-chrome") or shutil.which("chromium")
if not chrome:
    raise SystemExit("Install Chrome or Chromium before running the browser test.")

with tempfile.TemporaryDirectory() as temp:
    site = Path(temp) / "site"
    site.mkdir()
    for name in ("risk.js", "app.js", "excel.js", "portfolio.js", "import.js", "style.css"):
        shutil.copy(root / name, site)
    shutil.copytree(root / "assets", site / "assets")
    # Compressed sheet with shared strings and a skipped cell, like a saved Excel workbook.
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, 'w', compression=zipfile.ZIP_DEFLATED) as z:
        z.writestr('xl/sharedStrings.xml', '<sst><si><t>Change title</t></si><si><t>Impact</t></si><si><t>Likelihood</t></si><si><t>Example B</t></si></sst>')
        z.writestr('xl/worksheets/sheet1.xml', '<worksheet><sheetData><row r="1"><c r="A1" t="s"><v>0</v></c><c r="C1" t="s"><v>1</v></c><c r="D1" t="s"><v>2</v></c></row><row r="2"><c r="A2" t="s"><v>3</v></c><c r="C2"><v>2</v></c><c r="D2"><v>3</v></c></row></sheetData></worksheet>')
    fixture = base64.b64encode(buf.getvalue()).decode()
    page = (root / "index.html").read_text(encoding="utf-8")
    checks = (root / "tests" / "browser.js").read_text(encoding="utf-8").replace("COMPRESSED_FIXTURE", fixture)
    (site / "index.html").write_text(page.replace("</html>", "<script>" + checks + "</script></html>"), encoding="utf-8")
    handler = partial(SimpleHTTPRequestHandler, directory=str(site))
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        try:
            results = [subprocess.run([
                chrome, "--headless", "--window-size="+size, "--disable-gpu", "--no-first-run",
                "--disable-background-networking", "--disable-extensions",
                "--user-data-dir=" + str(Path(temp) / ("profile-" + size)), "--dump-dom",
                "--virtual-time-budget=12000", f"http://127.0.0.1:{server.server_port}/"
            ], capture_output=True, text=True, timeout=45) for size in ("1360,960","390,860")]
        finally:
            server.shutdown()
    for result in results:
        if result.returncode or 'data-checks="passed"' not in result.stdout:
            print(result.stderr[-2000:])
            print(result.stdout[:700])
            print(result.stdout[-700:])
            raise SystemExit("ChangeGuard browser checks failed.")
    print("Dashboard, guided scoring, residual risk, CAB scope, Arabic and English, legacy and compressed XLSX checks passed.")
