import os
import sys
import json
from http.server import SimpleHTTPRequestHandler, HTTPServer

LOG_FILE = os.path.expanduser('~/dynashift.log')

# Rewrite log file at start
with open(LOG_FILE, 'w') as f:
    f.write('=== Dynashift Log Session Started ===\n')

class CustomHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=os.path.expanduser('~/static'), **kwargs)

    def do_OPTIONS(self):
        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'POST, GET, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.end_headers()

    def do_POST(self):
        if self.path == '/api/log':
            length = int(self.headers.get('content-length', 0))
            body = self.rfile.read(length)
            try:
                data = json.loads(body.decode('utf-8'))
                ts = data.get('timestamp', '')
                t = data.get('type', 'sys').upper()
                msg = data.get('msg', '')
                line = f"[{ts}] [{t}] {msg}\n"
                with open(LOG_FILE, 'a') as f:
                    f.write(line)
                    f.flush()
            except Exception:
                pass
            self.send_response(200)
            self.send_header('Access-Control-Allow-Origin', '*')
            self.send_header('Content-Type', 'application/json')
            self.end_headers()
            self.wfile.write(b'{"status":"ok"}')
        else:
            self.send_response(404)
            self.end_headers()

    def end_headers(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Cache-Control', 'no-cache, no-store, must-revalidate')
        super().end_headers()

if __name__ == '__main__':
    port = 8080
    server = HTTPServer(('0.0.0.0', port), CustomHandler)
    print(f"Serving static + log API on port {port}...")
    server.serve_forever()
