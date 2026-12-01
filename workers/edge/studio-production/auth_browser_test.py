"""Offline browser contract: python3 workers/edge/studio-production/auth_browser_test.py
Requires Python Playwright and Chromium. No request is ever passed through to any host.
The separate Deno battery exercises real RSA signatures and the real Worker auth handlers.
"""
import json
import os
import shutil
import unittest
from pathlib import Path
from time import time
from urllib.parse import parse_qs, urlsplit
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[3] / "public"
ORIGIN = "https://studio.example.test"
LOGIN = "/studio/login.html"
SESSION = "/api/studio/session"
CSP = "; ".join(["default-src 'none'", "script-src 'self' https://accounts.google.com/gsi/client", "style-src 'self' https://accounts.google.com/gsi/style", "connect-src 'self' https://identitytoolkit.googleapis.com https://accounts.google.com/gsi/", "frame-src https://accounts.google.com/gsi/", "img-src data:", "form-action 'none'", "base-uri 'none'", "frame-ancestors 'none'"])
ASSETS = {LOGIN:"text/html", "/studio/login.css":"text/css", "/studio/js/login.js":"text/javascript", "/studio/js/session.js":"text/javascript", "/assets/brand/firebase-config.js":"text/javascript"}
GIS_FIXTURE = """window.google = { accounts: { id: {
initialize(options) {this.options=options;},
renderButton(parent) {const b=document.createElement('button'); b.textContent='Continue with Google'; b.onclick=()=>this.options.callback({credential:'fixture-google-proof'}); parent.append(b);}
} } };"""

class BrowserFlow(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.pw = sync_playwright().start()
        cls.browser = cls.pw.chromium.launch(executable_path=os.getenv("CHROMIUM_BIN") or shutil.which("chromium"), headless=True, args=["--disable-background-networking"])

    @classmethod
    def tearDownClass(cls):
        cls.browser.close()
        cls.pw.stop()

    def setUp(self):
        self.context = self.browser.new_context(service_workers="block", viewport={"width":900,"height":760})
        self.active = False
        self.admin = True
        self.google = True
        self.lifetime = 900
        self.requests = []
        self.unexpected = []
        self.errors = []
        self.context.route("**/*", self.network)
        self.page = self.context.new_page()
        self.page.on("pageerror", lambda error: self.errors.append(str(error)))
        self.page.on("console", lambda msg: self.errors.append(msg.text) if "violates the following" in msg.text.lower() else None)

    def tearDown(self):
        self.context.close()
        self.assertEqual(self.unexpected, [])
        self.assertEqual(self.errors, [])
        self.assertFalse(any("fixture-google-proof" in url or "fixture-id-token" in url or "fixture-password" in url for _,url,_ in self.requests))

    def network(self, route):
        r = route.request
        u = urlsplit(r.url)
        body = r.post_data_json if r.post_data else None
        self.requests.append((r.method,r.url,body))
        if u.hostname == "accounts.google.com" and u.path == "/gsi/client":
            return route.fulfill(content_type="text/javascript", body=GIS_FIXTURE)
        if u.hostname == "identitytoolkit.googleapis.com" and u.path.startswith("/v1/accounts:"):
            cors = {"Access-Control-Allow-Origin":ORIGIN,"Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Allow-Headers":"Content-Type"}
            if r.method == "OPTIONS": return route.fulfill(status=204, headers=cors)
            method = u.path.split(":")[-1]
            if method == "createAuthUri":
                return route.fulfill(status=200 if self.google else 503, json={"authUri":"https://accounts.google.com/o/oauth2/v2/auth?client_id=123-test.apps.googleusercontent.com"}, headers=cors)
            if method in ("signInWithPassword","signInWithIdp"):
                if not body.get("returnSecureToken"): self.unexpected.append("missing secure token request")
                return route.fulfill(json={"idToken":"fixture-id-token","refreshToken":"fixture-discard-me"},headers=cors)
        if u.hostname == "studio.example.test":
            if u.path in ASSETS:
                return route.fulfill(body=(ROOT / u.path.lstrip("/")).read_bytes(), content_type=ASSETS[u.path], headers={"Content-Security-Policy":CSP,"Cache-Control":"no-store","Cross-Origin-Opener-Policy":"same-origin-allow-popups"})
            if u.path == SESSION:
                if r.method == "POST":
                    if r.headers.get("authorization") != "Bearer fixture-id-token": self.unexpected.append("wrong bearer exchange")
                    if not self.admin: return route.fulfill(status=403,json={"error":"admin_required"})
                    self.active = True
                    return route.fulfill(json={"uid":"fixture","expiresAt":int(time())+self.lifetime},headers={"Set-Cookie":"__Host-studio-session=fixture; Path=/; Secure; HttpOnly; SameSite=Strict"})
                if r.method == "DELETE":
                    self.active = False
                    return route.fulfill(status=204,headers={"Set-Cookie":"__Host-studio-session=; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=0"})
                if r.method == "GET" and self.active and "__Host-studio-session=fixture" in (r.header_value("cookie") or ""):
                    return route.fulfill(json={"uid":"fixture","expiresAt":int(time())+self.lifetime})
                return route.fulfill(status=401,json={"error":"invalid_session"})
            if u.path == "/" and self.active:
                return route.fulfill(content_type="text/html",body='<!doctype html><meta charset="utf-8"><h1>Directory</h1><button data-studio-signout>Sign out</button><script type="module" src="/studio/js/session.js"></script>',headers={"Content-Security-Policy":"default-src 'none'; script-src 'self'; connect-src 'self'"})
        self.unexpected.append((r.method,u.hostname,u.path))
        route.abort()

    def screenshot(self, name):
        folder = os.environ.get("STUDIO_AUTH_SHOTS")
        if folder:
            path = Path(folder); path.mkdir(parents=True,exist_ok=True)
            self.page.screenshot(path=path/(name+".png"))

    def password_submit(self):
        self.page.get_by_label("Email address").fill("existing@example.test")
        self.page.get_by_label("Password",exact=True).fill("fixture-password")
        self.page.get_by_role("button",name="Sign in",exact=True).click()

    def test_password_and_signout_with_real_browser_cookie(self):
        self.page.goto(ORIGIN+LOGIN)
        expect(self.page.get_by_role("button",name="Continue with Google")).to_be_visible()
        self.screenshot("sign-in")
        for width in (224,256,320,390,1440,3840):
            self.page.set_viewport_size({"width":width,"height":760})
            self.assertLessEqual(self.page.evaluate("document.documentElement.scrollWidth"),width)
        self.page.set_viewport_size({"width":390,"height":760}); self.screenshot("sign-in-mobile")
        self.password_submit()
        expect(self.page.get_by_role("heading",name="Directory")).to_be_visible()
        self.assertEqual(self.page.evaluate("[document.cookie,localStorage.length,sessionStorage.length]"),["",0,0])
        self.assertTrue(any(b == {"email":"existing@example.test","password":"fixture-password","returnSecureToken":True} for _,url,b in self.requests if "signInWithPassword" in url))
        second = self.context.new_page(); second.goto(ORIGIN+"/")
        expect(second.get_by_role("heading",name="Directory")).to_be_visible()
        self.page.get_by_role("button",name="Sign out").click()
        expect(self.page.get_by_role("heading",name="Sign in to Studio")).to_be_visible()
        second.wait_for_url(ORIGIN+LOGIN)
        self.assertFalse(self.active)
        self.assertFalse(any(c["name"].startswith("__Host-") for c in self.context.cookies()))

    def test_google_existing_only_and_non_admin_message(self):
        self.admin = False
        self.page.goto(ORIGIN+LOGIN)
        self.page.get_by_role("button",name="Continue with Google").click()
        expect(self.page.get_by_text("This account does not have Studio admin access.",exact=False)).to_be_visible()
        self.screenshot("access-denied")
        exchange = next(b for _,url,b in self.requests if "signInWithIdp" in url)
        self.assertIs(exchange["autoCreate"],False)
        self.assertEqual(parse_qs(exchange["postBody"]),{"providerId":["google.com"],"id_token":["fixture-google-proof"]})
        self.assertFalse(self.active)
        self.admin = True
        self.page.get_by_role("button",name="Continue with Google").click()
        expect(self.page.get_by_role("heading",name="Directory")).to_be_visible()
        self.assertEqual(self.page.evaluate("[localStorage.length,sessionStorage.length]"),[0,0])

    def test_provider_placeholder_is_not_a_working_google_button(self):
        # A denied origin can leave a visible wrapper while its actual control is hidden.
        self.page.route('https://accounts.google.com/gsi/client', lambda route: route.fulfill(content_type='text/javascript', body="window.google={accounts:{id:{initialize(){},renderButton(p){const w=document.createElement('div');w.setAttribute('role','button');w.textContent='Continue with Google';const b=document.createElement('button');b.hidden=true;w.append(b);p.append(w)}}}}"))
        self.page.goto(ORIGIN+LOGIN)
        expect(self.page.get_by_role('button',name='Retry Google sign-in')).to_be_visible(timeout=10000)
        expect(self.page.get_by_label('Email address')).to_be_enabled()

    def test_password_still_works_with_google_offline_and_session_expires(self):
        self.google = False; self.lifetime = 2
        self.page.goto(ORIGIN+LOGIN)
        expect(self.page.get_by_role("button",name="Retry Google sign-in")).to_be_visible()
        self.password_submit()
        expect(self.page.get_by_role("heading",name="Directory")).to_be_visible()
        expect(self.page.get_by_text("Your Studio session ended.",exact=False)).to_be_visible(timeout=5000)
        self.screenshot("session-ended")

if __name__ == "__main__":
    unittest.main(verbosity=2)
