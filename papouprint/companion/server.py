"""PapouPrint Companion: localhost-only, read-only printer access."""
import ipaddress
import json
import math
import re
from pathlib import Path
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.request import Request, build_opener, ProxyHandler, HTTPRedirectHandler
from urllib.parse import urlsplit
from urllib.error import URLError

ROOT = Path(__file__).resolve().parent
NETWORKS = tuple(ipaddress.ip_network(x) for x in ("10.0.0.0/8", "172.16.0.0/12", "192.168.0.0/16"))
ID = re.compile(r"[a-zA-Z0-9_-]{1,48}")
MAX_BODY = 65536

def load_printers(path=ROOT / "printers.local.json"):
    if not path.exists():
        return {}
    if path.stat().st_size > MAX_BODY:
        raise ValueError("Config too large")
    data = json.loads(path.read_text(encoding="utf-8"))
    rows = data.get("printers") if isinstance(data, dict) else None
    if not isinstance(rows, list) or len(rows) > 20:
        raise ValueError("Invalid printers list")
    result = {}
    for row in rows:
        if not isinstance(row, dict):
            raise ValueError("Invalid printer")
        ident, name, host, key = (row.get(k) for k in ("id", "name", "host", "api_key"))
        if not isinstance(ident, str) or not ID.fullmatch(ident) or ident in result:
            raise ValueError("Invalid or duplicate ID")
        if not isinstance(name, str) or not 1 <= len(name) <= 80:
            raise ValueError("Invalid name")
        if not isinstance(host, str):
            raise ValueError("Invalid host")
        addr = ipaddress.IPv4Address(host)
        if not any(addr in net for net in NETWORKS):
            raise ValueError("Only RFC1918 IPv4 addresses allowed")
        if not isinstance(key, str) or not 1 <= len(key) <= 256 or any(not 33 <= ord(c) <= 126 for c in key):
            raise ValueError("Invalid API key")
        result[ident] = {"name": name, "host": str(addr), "api_key": key}
    return result

class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None

def numeric(value):
    return value if type(value) in (int, float) and math.isfinite(value) else None

def normalize_status(data):
    if not isinstance(data, dict) or not isinstance(data.get("printer"), dict):
        raise ValueError("Invalid status payload")
    p, job = data["printer"], data.get("job")
    state = p.get("state")
    if not isinstance(state, str) or not state or len(state) > 64:
        raise ValueError("Invalid printer state")
    result = {"state": state}
    for key in ("temp_nozzle", "temp_bed", "target_nozzle", "target_bed"):
        result[key] = numeric(p.get(key))
    result["job"] = None
    if isinstance(job, dict):
        result["job"] = {key: numeric(job.get(key)) for key in ("id", "progress", "time_remaining", "time_printing")}
    return result

def get_status(printer):
    opener = build_opener(ProxyHandler({}), NoRedirect())
    request = Request("http://" + printer["host"] + "/api/v1/status",
                      headers={"X-Api-Key": printer["api_key"], "Accept": "application/json"},
                      method="GET")
    with opener.open(request, timeout=4) as response:
        payload = response.read(MAX_BODY + 1)
    if len(payload) > MAX_BODY:
        raise ValueError("Response too large")
    return normalize_status(json.loads(payload))

class Handler(BaseHTTPRequestHandler):
    printers = {}
    def reply(self, status, content, mime="application/json; charset=utf-8"):
        if not isinstance(content, bytes):
            content = json.dumps(content, ensure_ascii=False, allow_nan=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", mime)
        self.send_header("Content-Length", str(len(content)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Content-Security-Policy", "default-src 'self'; style-src 'self'; script-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'")
        self.end_headers()
        self.wfile.write(content)
    def do_GET(self):
        if self.headers.get("Host") not in ("127.0.0.1:8765", "localhost:8765"):
            return self.reply(403, {"error": "Invalid host"})
        path = urlsplit(self.path).path
        static = {"/": ("index.html", "text/html; charset=utf-8"),
                  "/app.js": ("app.js", "text/javascript; charset=utf-8"),
                  "/style.css": ("style.css", "text/css; charset=utf-8")}
        if path in static:
            name, mime = static[path]
            return self.reply(200, (ROOT / name).read_bytes(), mime)
        if path == "/api/printers":
            return self.reply(200, [{"id": k, "name": v["name"]} for k, v in self.printers.items()])
        prefix = "/api/status/"
        if path.startswith(prefix) and path[len(prefix):] in self.printers:
            try:
                return self.reply(200, get_status(self.printers[path[len(prefix):]]))
            except (OSError, ValueError, URLError):
                return self.reply(502, {"error": "PrusaLink unavailable or authentication rejected"})
        self.reply(404, {"error": "Not found"})
    def deny(self):
        self.reply(405, {"error": "Read only"})
    do_POST = do_PUT = do_PATCH = do_DELETE = do_OPTIONS = deny

def main():
    Handler.printers = load_printers()
    with ThreadingHTTPServer(("127.0.0.1", 8765), Handler) as httpd:
        print("PapouPrint Companion: http://127.0.0.1:8765")
        httpd.serve_forever()

if __name__ == "__main__":
    main()
