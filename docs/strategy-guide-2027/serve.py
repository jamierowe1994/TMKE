"""Local preview server for the strategy guide (draft only, never deployed).

Serves this folder on 127.0.0.1:4380 and accepts POST /save-edits, which writes
the page's text edits to edits.json beside index.html. index.html applies
edits.json over content.js when it loads, so changes survive a reload.
"""
import json
import os
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

HERE = os.path.dirname(os.path.abspath(__file__))
EDITS = os.path.join(HERE, "edits.json")
MAX = 2 * 1024 * 1024


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw):
        super().__init__(*a, directory=HERE, **kw)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def do_POST(self):
        if self.path != "/save-edits":
            self.send_error(404)
            return
        n = int(self.headers.get("Content-Length") or 0)
        if n <= 0 or n > MAX:
            self.send_error(413)
            return
        try:
            data = json.loads(self.rfile.read(n).decode("utf-8"))
            if not isinstance(data, dict) or not all(isinstance(k, str) and isinstance(v, str) for k, v in data.items()):
                raise ValueError("expected an object of strings")
        except Exception as e:  # noqa: BLE001
            self.send_error(400, str(e))
            return
        tmp = EDITS + ".tmp"
        with open(tmp, "w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False, indent=2, sort_keys=True)
        os.replace(tmp, EDITS)
        self.send_response(204)
        self.end_headers()


if __name__ == "__main__":
    ThreadingHTTPServer(("127.0.0.1", 4380), Handler).serve_forever()
