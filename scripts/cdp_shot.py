#!/usr/bin/env python3
"""cdp_shot.py — CDP driver: navigate a tab to a URL, wait, capture screenshot.
Usage: python3 cdp_shot.py <url> <out.png> [wait_seconds] [width] [height] [scroll_to_id]
"""
import base64
import json
import os
import socket
import struct
import sys
import time
import urllib.request

DEBUG_PORT = int(os.environ.get("CDP_PORT", "9333"))

def ws_connect(host, port, path):
    s = socket.create_connection((host, port))
    key = base64.b64encode(os.urandom(16)).decode()
    s.sendall((f"GET {path} HTTP/1.1\r\nHost: {host}:{port}\r\nUpgrade: websocket\r\n"
               f"Connection: Upgrade\r\nSec-WebSocket-Key: {key}\r\nSec-WebSocket-Version: 13\r\n\r\n").encode())
    while b"\r\n\r\n" not in s.recv(4096):
        pass
    return s

def ws_send(sock, text):
    data = text.encode()
    mask = os.urandom(4)
    header = b"\x81"
    n = len(data)
    if n < 126:
        header += bytes([0x80 | n])
    elif n < 65536:
        header += bytes([0x80 | 126]) + struct.pack(">H", n)
    else:
        header += bytes([0x80 | 127]) + struct.pack(">Q", n)
    sock.sendall(header + mask + bytes(b ^ mask[i % 4] for i, b in enumerate(data)))

def ws_recv(sock):
    header = sock.recv(2)
    n = header[1] & 0x7F
    if n == 126:
        n = struct.unpack(">H", sock.recv(2))[0]
    elif n == 127:
        n = struct.unpack(">Q", sock.recv(8))[0]
    data = b""
    while len(data) < n:
        data += sock.recv(n - len(data))
    return data

class CDP:
    def __init__(self, host, port, tab_id):
        self.sock = ws_connect(host, port, f"/devtools/page/{tab_id}")
        self.mid = 0
    def send(self, method, params=None):
        self.mid += 1
        ws_send(self.sock, json.dumps({"id": self.mid, "method": method, "params": params or {}}))
        while True:
            j = json.loads(ws_recv(self.sock))
            if j.get("id") == self.mid:
                return j
    def evaluate(self, expr):
        r = self.send("Runtime.evaluate", {"expression": expr, "returnByValue": True})
        return r.get("result", {}).get("result", {}).get("value")

def main():
    url, out = sys.argv[1], sys.argv[2]
    wait = float(sys.argv[3]) if len(sys.argv) > 3 else 15
    width = int(sys.argv[4]) if len(sys.argv) > 4 else 1400
    height = int(sys.argv[5]) if len(sys.argv) > 5 else 1000
    scroll_id = sys.argv[6] if len(sys.argv) > 6 else None

    tabs = json.loads(urllib.request.urlopen(f"http://127.0.0.1:{DEBUG_PORT}/json", timeout=15).read())
    existing = next((t for t in tabs if url.split("?")[0] in t.get("url", "") and t.get("type") == "page"), None)
    if existing:
        cdp = CDP("127.0.0.1", DEBUG_PORT, existing["id"])
    else:
        req = urllib.request.Request(f"http://127.0.0.1:{DEBUG_PORT}/json/new?about:blank", method="PUT")
        tab = json.loads(urllib.request.urlopen(req, timeout=15).read())
        cdp = CDP("127.0.0.1", DEBUG_PORT, tab["id"])
    cdp.send("Runtime.enable")
    cdp.send("Page.enable")
    cdp.send("Emulation.setDeviceMetricsOverride",
             {"width": width, "height": height, "deviceScaleFactor": 1, "mobile": False})
    cdp.send("Page.navigate", {"url": url})
    time.sleep(wait)
    if scroll_id:
        cdp.send("Runtime.evaluate",
                 {"expression": f"document.getElementById({json.dumps(scroll_id)}).scrollIntoView({{block:'center'}})"})
        time.sleep(3)
    state = cdp.evaluate("({stage: window.__stage, errs: (window.__errs||[]).length})")
    print("STATE:", json.dumps(state.get("result", {}).get("value", state)))
    shot = cdp.send("Page.captureScreenshot", {"format": "png"})
    data = shot.get("result", {}).get("data")
    open(out, "wb").write(base64.b64decode(data))
    print("saved", out)

if __name__ == "__main__":
    main()
