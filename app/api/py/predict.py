"""Vercel Python function: wraps Yusuf's model/predict.py.

Until the model package lands, this returns 503 so the Next.js route
falls back. When it lands: copy model/ next to this file (scripts handle it)
and uncomment the import.
"""
from http.server import BaseHTTPRequestHandler
import json

# from model.predict import predict  # TODO(sat 6pm): enable when model/ arrives
predict = None


class handler(BaseHTTPRequestHandler):
    def _send(self, status, payload):
        body = json.dumps(payload).encode()
        self.send_response(status)
        self.send_header("content-type", "application/json")
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):  # warm-up ping
        self._send(200, {"ok": True, "model_loaded": predict is not None})

    def do_POST(self):
        if predict is None:
            return self._send(503, {"error": "model not connected"})
        try:
            length = int(self.headers.get("content-length", 0))
            profile = json.loads(self.rfile.read(length) or b"{}")
            self._send(200, predict(profile))
        except Exception:
            self._send(500, {"error": "prediction failed"})
