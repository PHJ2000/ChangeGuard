"""Run against a disposable localhost origin and browser profile. No user data."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import shutil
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
    for name in ("risk.js", "app.js", "excel.js", "style.css"):
        shutil.copy(root / name, site)
    shutil.copytree(root / "assets", site / "assets")
    page = (root / "index.html").read_text(encoding="utf-8")
    checks = (root / "tests" / "browser.js").read_text(encoding="utf-8")
    (site / "index.html").write_text(page.replace("</html>", "<script>" + checks + "</script></html>"), encoding="utf-8")
    handler = partial(SimpleHTTPRequestHandler, directory=str(site))
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        try:
            result = subprocess.run([
                chrome, "--headless", "--disable-gpu", "--no-first-run",
                "--disable-background-networking", "--disable-extensions",
                "--user-data-dir=" + str(Path(temp) / "profile"), "--dump-dom",
                "--virtual-time-budget=4000", f"http://127.0.0.1:{server.server_port}/"
            ], capture_output=True, text=True, timeout=45)
        finally:
            server.shutdown()
    if result.returncode or 'data-checks="passed"' not in result.stdout:
        print(result.stderr[-2000:])
        print(result.stdout[:700])
        raise SystemExit("ChangeGuard browser checks failed.")
    print("English, Arabic, rating, controls, local register, print layout and spreadsheet checks passed.")
