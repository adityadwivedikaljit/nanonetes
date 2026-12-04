import { publicPlatform } from './public.ts';
import type { PlatformEnv } from './members.ts';
import type { ExpiringStore } from './storage.ts';

/**
 * End to end through the real dispatcher: the same URL yields either the
 * authored page byte for byte, or that page with exactly one row added.
 *
 * The reserved areas must be unnameable to anyone who cannot prove the claim —
 * that is the CEO's test ("do they somehow get access to reserved areas, or
 * even the knowledge of their existence?"), and it is checked on bytes here,
 * not on a screenshot.
 */
const assets = {
  async fetch(req: Request) {
    const p = new URL(req.url).pathname;
    try {
      return new Response(await Deno.readFile('public' + p));
    } catch {
      return new Response(null, { status: 404 });
    }
  },
};
const env = { ASSETS: assets } as PlatformEnv;
const ttl = {} as ExpiringStore;

const NAMES = ['admin.nanonetes.com', 'crm.nanonetes.com', 'mail.nanonetes.com'];

Deno.test('an anonymous visitor cannot tell the reserved areas exist', async () => {
  for (const path of ['/', '/platform/brain/', '/platform/pricing/', '/platform/regions/']) {
    const res = await publicPlatform(new Request('https://nanonetes.com' + path), env, ttl);
    if (!res || res.status !== 200) throw new Error(`${path} did not serve`);
    const html = await res.text();
    for (const name of NAMES) {
      if (html.includes(name)) throw new Error(`${path} names ${name} in an anonymous response`);
    }
    for (const word of ['data-admin', 'nn-admin']) {
      if (html.includes(word)) throw new Error(`${path} ships the admin row markup (${word})`);
    }
  }
});

Deno.test('a forged cookie proves nothing; the page is unchanged', async () => {
  const forged = new Request('https://nanonetes.com/', { headers: { cookie: 'nn_session=' + 'b'.repeat(64) } });
  const html = await (await publicPlatform(forged, env, ttl))!.text();
  for (const name of NAMES) if (html.includes(name)) throw new Error(`a forged cookie opened the row: ${name}`);
});

Deno.test('a proved admin gets the row, and the rest of the page is untouched', async () => {
  const session = 'c'.repeat(64);
  const auth = (() =>
    Promise.resolve(
      new Response(JSON.stringify({ user: { id: 'uid-admin', isAdmin: true } }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      }),
    )) as unknown as typeof fetch;
  const realFetch = globalThis.fetch;
  // Prove the claim the way production does — server to server against the
  // company session — without reaching the network in this battery.
  globalThis.fetch = auth;
  try {
    const adminRes = await publicPlatform(new Request('https://nanonetes.com/', { headers: { cookie: 'nn_session=' + session } }), env, ttl);
    const admin = await adminRes!.text();
    for (const name of NAMES) if (!admin.includes(name)) throw new Error(`a proved admin did not get ${name}`);

    const anon = await (await publicPlatform(new Request('https://nanonetes.com/'), env, ttl))!.text();
    // The difference is exactly the slot: the admin response carries the row
    // where the anonymous response still carries the empty marker. Put the
    // marker back and the two bodies must be byte-identical.
    const row = /<div class="nn-admin" data-admin="1">[\s\S]*?<\/div>/;
    const identical = admin.replace(row, '<!--admin-nav--><!--/admin-nav-->') === anon;
    if (!identical) throw new Error('an admin response differs beyond the admin row');
  } finally {
    globalThis.fetch = realFetch;
  }
});

Deno.test('a non-admin session gets nothing extra either', async () => {
  const session = 'd'.repeat(64);
  const realFetch = globalThis.fetch;
  globalThis.fetch = ((() =>
    Promise.resolve(new Response(JSON.stringify({ user: { id: 'uid-user', isAdmin: false } }), { status: 200 }))) as unknown) as typeof fetch;
  try {
    const html = await (await publicPlatform(new Request('https://nanonetes.com/', { headers: { cookie: 'nn_session=' + session } }), env, ttl))!.text();
    for (const name of NAMES) if (html.includes(name)) throw new Error(`a non-admin session saw ${name}`);
  } finally {
    globalThis.fetch = realFetch;
  }
});
