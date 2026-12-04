// Dedicated sign-in surface: no persistent Firebase SDK instance, refresh loop, analytics, or access to other sites' sessions.
(() => {
  "use strict";
  const form = document.querySelector("#password-form");
  const fields = form.querySelector("fieldset");
  const password = document.querySelector("#password");
  const status = document.querySelector("#status");
  const googleStatus = document.querySelector("#google-status");
  const googleButton = document.querySelector("#google-button");
  const retry = document.querySelector("#google-retry");
  const session = "/api/studio/session";
  const config = window.NN_FIREBASE;
  if (window.top !== window || !window.isSecureContext || config?.projectId !== "nanonetes" || !config.apiKey) {
    status.textContent = "Sign-in is unavailable. Open Studio directly over HTTPS and reload.";
    googleStatus.textContent = "";
    return;
  }
  const common = { cache: "no-store", redirect: "error" };
  let busy = false;
  // ONE LOGIN FOR THE COMPANY (docs/backend-and-auth.md §3). A person already
  // signed in anywhere on nanonetes.com holds the domain-wide `nn_session`
  // cookie; the studio trades that for its own short host-only handle instead
  // of asking for a password again. Nothing is asked of the browser here —
  // the POST is same-origin, and the server decides who the cookie belongs to.
  async function sharedLogin() {
    try {
      const res = await fetch(session, { ...common, method: "POST", credentials: "same-origin", signal: AbortSignal.timeout(15000) });
      if (!res.ok) return false;
      const check = await fetch(session, { ...common, credentials: "same-origin", signal: AbortSignal.timeout(15000) });
      if (!check.ok) return false;
      location.replace("/");
      return true;
    } catch {
      return false;
    }
  }
  void (async () => {
    status.textContent = "Checking your Nanonetes sign-in…";
    if (await sharedLogin()) return;
    // No company session on this browser: the form below is the only way in,
    // and it signs in with the same account, then mints the same two cookies.
    status.textContent = "";
    fields.disabled = false;
  })();
  function message(code) {
    if (code === "admin_required") return "This account does not have Studio admin access. Ask your administrator to check your access.";
    if (code === "recent_login_required") return "Sign in again to start a fresh Studio session.";
    if (code === "TOO_MANY_ATTEMPTS_TRY_LATER" || code === "QUOTA_EXCEEDED") return "Too many attempts. Wait a few minutes before trying again.";
    if (code === "MFA_REQUIRED" || code === "MISSING_RECAPTCHA_TOKEN" || code === "CAPTCHA_CHECK_FAILED") return "This account needs additional verification that Studio cannot complete here. Contact your administrator.";
    if (["EMAIL_NOT_FOUND", "INVALID_EMAIL", "INVALID_PASSWORD", "INVALID_LOGIN_CREDENTIALS", "USER_DISABLED", "USER_NOT_FOUND", "FEDERATED_USER_ID_ALREADY_LINKED", "ACCOUNT_EXISTS_WITH_DIFFERENT_CREDENTIAL"].includes(code)) return "Sign-in was not accepted. Use the email and password or Google account already linked to Nanonetes.";
    return "Sign-in could not finish. Check your connection and try again.";
  }
  // Only the existing public web API key is a query parameter. Every identity proof and password travels in a POST body or Authorization header.
  async function firebase(method, body) {
    const url = new URL("https://identitytoolkit.googleapis.com/v1/accounts:" + method);
    url.searchParams.set("key", config.apiKey);
    const res = await fetch(url, { ...common, method: "POST", mode: "cors", credentials: "omit", referrerPolicy: "strict-origin", headers: {"Content-Type":"application/json"}, body: JSON.stringify(body), signal:AbortSignal.timeout(20000) });
    const value = await res.json();
    if (!res.ok || value.error) throw new Error(String(value.error?.message || "unavailable").split(" : ")[0]);
    return value;
  }
  async function signIn(method, body) {
    if (busy) return;
    busy = true; fields.disabled = true; googleButton.inert = true;
    status.textContent = "Signing in…";
    try {
      const { idToken, mfaPendingCredential, needConfirmation } = await firebase(method, body);
      if (mfaPendingCredential) throw new Error("MFA_REQUIRED");
      if (needConfirmation) throw new Error("ACCOUNT_EXISTS_WITH_DIFFERENT_CREDENTIAL");
      if (typeof idToken !== "string" || !idToken) throw new Error("invalid_session");
      const res = await fetch(session, { ...common, method: "POST", credentials:"same-origin", headers: {Authorization: "Bearer " + idToken}, signal:AbortSignal.timeout(15000) });
      if (!res.ok) throw new Error((await res.json()).error);
      // The browser must actually accept the host-only cookie before we navigate.
      const check = await fetch(session, { ...common, credentials:"same-origin", signal:AbortSignal.timeout(15000) });
      if (!check.ok) { status.textContent = "Studio could not open the session. Allow cookies for this site and try again."; return; }
      location.replace("/");
    } catch (error) { status.textContent = message(error?.message); }
    finally { password.value = ""; fields.disabled = false; googleButton.inert = false; busy = false; }
  }
  form.addEventListener("submit", event => {
    event.preventDefault();
    const body = { email: document.querySelector("#email").value.trim(), password: password.value, returnSecureToken: true };
    password.value = "";
    void signIn("signInWithPassword", body);
  });
  fields.disabled = false;
  if (location.hash === "#expired") status.textContent = "Your Studio session ended. Sign in again to continue.";
  if (location.hash === "#connection") status.textContent = "Studio could not verify your session. Check your connection and sign in again.";

  function loadGoogle() {
    if (window.google?.accounts?.id) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      const failed = () => { clearTimeout(timer); script.remove(); reject(new Error("google_unavailable")); };
      const timer = setTimeout(failed, 12000);
      script.src = "https://accounts.google.com/gsi/client";
      script.referrerPolicy = "strict-origin";
      script.onload = () => { clearTimeout(timer); window.google?.accounts?.id ? resolve() : failed(); };
      script.onerror = failed;
      document.head.append(script);
    });
  }
  async function prepareGoogle() {
    retry.hidden = true;
    googleStatus.textContent = "Preparing Google sign-in…";
    try {
      // Discover the configured provider's *public* OAuth client ID from its standard authorization URI.
      // Never navigate to the URI, use its sessionId, or follow any URL returned by the service.
      const {authUri} = await firebase("createAuthUri", {providerId:"google.com", continueUri:location.origin+"/studio/login.html", authFlowType:"CODE_FLOW"});
      const auth = new URL(authUri);
      const clientId = auth.searchParams.get("client_id");
      if (auth.origin !== "https://accounts.google.com" || !clientId || !/^[\w.-]+\.apps\.googleusercontent\.com$/.test(clientId)) throw new Error("invalid_google_config");
      await loadGoogle();
      const google = window.google.accounts.id;
      google.initialize({client_id:clientId, auto_select:false, ux_mode:"popup", callback: result => {
        if (typeof result?.credential !== "string" || !result.credential) { status.textContent = "Google sign-in did not finish. Try again."; return; }
        // Same autoCreate:false used by Firebase JS SDK's OAuthCredential reauthentication resolver.
        // A Google identity that is not an existing Firebase user must not be registered by Studio.
        void signIn("signInWithIdp", { requestUri:location.origin, returnSecureToken:true, autoCreate:false, postBody:new URLSearchParams({id_token:result.credential,providerId:"google.com"}).toString() });
      }});
      googleButton.replaceChildren();
      google.renderButton(googleButton, {type:"standard",theme:"filled_black",shape:"rectangular",text:"continue_with",size:"large"});
      // GIS can load successfully but leave a zero-size iframe on an unapproved origin.
      // Don't hide the fallback just because the library created a DOM node.
      let visible=false;
      for(let i=0;i<30&&!visible;i++){
        const control=googleButton.querySelector('iframe') || googleButton.querySelector('button');
        const rect=control?.getBoundingClientRect();
        visible=!!rect && rect.width>=40 && rect.height>=20;
        if(!visible)await new Promise(resolve=>setTimeout(resolve,200));
      }
      if(!visible){googleButton.replaceChildren();throw Error('google_button_unavailable');}
      googleStatus.textContent = "";
    } catch { googleStatus.textContent = "Google sign-in is unavailable. Retry, or use your linked email and password."; retry.hidden = false; }
  }
  retry.addEventListener("click", prepareGoogle);
  void prepareGoogle();
})();
