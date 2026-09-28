// Nanonetes — Firebase web app config (project "nanonetes", Spark).
// These values are public by design: access is governed by Auth provider
// settings and authorized domains, never by secrecy of this file.
window.NN_FIREBASE = {
  apiKey: "AIzaSyAFEPaEzUmiXo1YecJBncuplWAv1NDUi-w",
  authDomain: "nanonetes.firebaseapp.com",
  projectId: "nanonetes",
  appId: "1:709923784141:web:f9e8fc35084c5accba7084",
  storageBucket: "nanonetes.firebasestorage.app",
  messagingSenderId: "709923784141",
};

// Platform API (workers/api) — separate Worker origin. Browser clients use
// Bearer ID tokens against it: the .nanonetes.com cookie cannot cross sites.
window.NN_API_BASE = "https://nanonetes-api.dwikaljit.workers.dev";
// Same-site auth host (cookie flows: SSO session mint + explicit sign-out).
window.NN_AUTH_HOST = "https://auth.nanonetes.com";
