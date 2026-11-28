"""Vercel Python function wrapping Yusuf's model (api/py/_model, copied by scripts/sync-model.mjs).

POST  JSON profile (plan §7.1) -> 200 prediction (§7.2)
                                -> 422 {"error": "..."} for bad input (ValueError from predict)
GET   warm-up ping              -> 200 {"ok": true}

Local dev: `npm run model` serves this on http://localhost:8000, and
PREDICT_URL=http://localhost:8000 in .env.local points the Next.js route at it.
"""
import ctypes
import importlib.util
import json
import os
import sys
from http.server import BaseHTTPRequestHandler, HTTPServer

# Vercel's Python runtime has no libgomp (GNU OpenMP), which LightGBM's compiled library needs.
# We ship a copy (conda-forge libgomp 12.2.0, GCC Runtime Library Exception) and load it
# globally first, so LightGBM finds "libgomp.so.1" already in memory. Linux only.
if sys.platform.startswith("linux"):
    _gomp = os.path.join(os.path.dirname(os.path.abspath(__file__)), "_lib", "libgomp.so.1")
    if os.path.exists(_gomp):
        ctypes.CDLL(_gomp, mode=ctypes.RTLD_GLOBAL)

# Load Yusuf's _model/predict.py by path under a unique name. A plain `from predict import predict`
# breaks on Vercel: this handler file is itself imported as module "predict", so Python would
# find this file again instead of the model.
_MODEL_FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "_model", "predict.py")
_spec = importlib.util.spec_from_file_location("gradient_model_predict", _MODEL_FILE)
_mod = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(_mod)  # loads the model once per instance
predict = _mod.predict


class handler(BaseHTTPRequestHandler):
    def _send(self, status, payload):
        body = json.dumps(payload).encode()
        self.send_response(status)
        self.send_header("content-type", "application/json")
        self.send_header("content-length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        self._send(200, {"ok": True})

    def do_POST(self):
        try:
            length = int(self.headers.get("content-length") or 0)
            profile = json.loads(self.rfile.read(length) or b"{}")
        except (ValueError, json.JSONDecodeError):
            return self._send(400, {"error": "We couldn't read that request."})
        # Batch: {"profiles": [...]} -> {"results": [prediction | {"error": "..."}]}
        # Used for "what would help most" and the country comparison, so they cost one call.
        if isinstance(profile, dict) and isinstance(profile.get("profiles"), list):
            results = []
            for p in profile["profiles"][:12]:
                try:
                    results.append(predict(p))
                except ValueError as e:
                    results.append({"error": str(e)})
                except Exception:
                    results.append({"error": "The model couldn't make a prediction."})
            return self._send(200, {"results": results})
        try:
            return self._send(200, predict(profile))
        except ValueError as e:  # plain-English message from the model
            return self._send(422, {"error": str(e)})
        except Exception:
            return self._send(500, {"error": "The model couldn't make a prediction."})

    def log_message(self, *args):
        pass


if __name__ == "__main__":
    print("Model ready on http://localhost:8000")
    HTTPServer(("127.0.0.1", 8000), handler).serve_forever()
