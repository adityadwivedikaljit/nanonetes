// One Durable Object per independently versioned record. Immutable content,
// draft pointers, publication pointers and revocable sessions do not share a lock.
import type { StudioStateBucket } from "../edge/studio-production/client-store.ts";
import type { StudioSessionEnv } from "../edge/studio-production/auth.ts";
import type { ExpiringStore } from '../platform/storage.ts';

type Cell = string | number | ArrayBuffer | null;
interface ActorStorage {
  sql: {
    exec<T extends Record<string, Cell>>(
      sql: string,
      ...args: Cell[]
    ): Iterable<T> & { toArray(): T[] };
  };
  transactionSync<T>(f: () => T): T;
  getAlarm(): Promise<number | null>;
  setAlarm(at: number): Promise<void>;
}
export interface StudioNamespace {
  idFromName(key: string): unknown;
  get(id: unknown): { fetch(request: Request): Promise<Response> };
}
const CHUNK = 128 * 1024, MAX = 48 * 1024 * 1024, HOUR = 3_600_000;
type Pointer = { generation: string; size: number; expires: number };
export class StudioState {
  private readonly db: ActorStorage;
  constructor(ctx: { storage: ActorStorage }) {
    this.db = ctx.storage;
    this.db.sql.exec(
      "CREATE TABLE IF NOT EXISTS current (id INTEGER PRIMARY KEY CHECK(id=1), generation TEXT NOT NULL, size INTEGER NOT NULL, expires INTEGER NOT NULL)",
    );
    this.db.sql.exec(
      "CREATE TABLE IF NOT EXISTS parts (g TEXT NOT NULL,n INTEGER NOT NULL,bytes BLOB NOT NULL, PRIMARY KEY(g,n))",
    );
    this.db.sql.exec(
      "CREATE TABLE IF NOT EXISTS retired (g TEXT PRIMARY KEY, expires INTEGER NOT NULL)",
    );
  }
  private current() {
    const row = this.db.sql.exec<Pointer>("SELECT generation,size,expires FROM current WHERE id=1")
      .toArray()[0];
    return row && (!row.expires || row.expires > Date.now()) ? row : null;
  }
  private async schedule(at: number) {
    const prev = await this.db.getAlarm();
    if (prev === null || prev > at) await this.db.setAlarm(at);
  }
  private prune() {
    const time = Date.now();
    this.db.transactionSync(() => {
      this.db.sql.exec(
        "DELETE FROM parts WHERE g IN (SELECT generation FROM current WHERE expires>0 AND expires<=?)",
        time,
      );
      this.db.sql.exec("DELETE FROM current WHERE expires>0 AND expires<=?", time);
      this.db.sql.exec(
        "DELETE FROM parts WHERE g IN (SELECT g FROM retired WHERE expires<=?)",
        time,
      );
      this.db.sql.exec("DELETE FROM retired WHERE expires<=?", time);
    });
  }
  async alarm() {
    this.prune();
    const at = this.db.sql.exec<{ at: number | null }>(
      "SELECT MIN(expires) AS at FROM (SELECT expires FROM retired UNION ALL SELECT expires FROM current WHERE expires>0)",
    ).toArray()[0]?.at;
    if (at) await this.schedule(at);
  }
  async fetch(req: Request): Promise<Response> {
    const method = req.method, sql = this.db.sql;
    if (method === "HEAD" || method === "GET") {
      const row = this.current();
      if (!row) return new Response(null, { status: 404 });
      const headers = { "etag": '"' + row.generation + '"', "x-studio-size": String(row.size) };
      if (method === "HEAD") return new Response(null, { headers });
      // A reader keeps its generation even if another request moves the pointer.
      let n = 0, left = row.size;
      return new Response(
        new ReadableStream<Uint8Array>({
          pull(controller) {
            if (!left) {
              controller.close();
              return;
            }
            const chunk = sql.exec<{ bytes: ArrayBuffer }>(
              "SELECT bytes FROM parts WHERE g=? AND n=?",
              row.generation,
              n++,
            ).toArray()[0];
            if (!chunk) {
              controller.error(Error("Incomplete private record"));
              return;
            }
            left -= chunk.bytes.byteLength;
            controller.enqueue(new Uint8Array(chunk.bytes));
          },
        }),
        { headers },
      );
    }
    if (method === "DELETE") {
      this.db.transactionSync(() => {
        sql.exec("DELETE FROM parts WHERE g IN (SELECT generation FROM current)");
        sql.exec("DELETE FROM current");
      });
      return new Response(null, { status: 204 });
    }
    if (method !== "PUT") return new Response(null, { status: 405 });
    const match = req.headers.get("if-match"), create = req.headers.get("if-none-match") === "*";
    if ((!match && !create) || (match && create)) return new Response(null, { status: 428 });
    const ttl = Number(req.headers.get("x-studio-ttl") || 0);
    if (
      !Number.isSafeInteger(ttl) || ttl < 0 || ttl > 30*86400 ||
      Number(req.headers.get("content-length")) > MAX
    ) return new Response(null, { status: 413 });
    const fits = () => {
      const row = this.current();
      return create ? !row : row && match === '"' + row.generation + '"';
    };
    if (!fits()) return new Response(null, { status: 412 });
    const g = crypto.randomUUID();
    const gcAt = Date.now() + HOUR;
    sql.exec("INSERT INTO retired(g,expires) VALUES(?,?)", g, gcAt);
    await this.schedule(gcAt);
    let size = 0, n = 0, installed = false;
    try {
      const reader = req.body?.getReader();
      if (reader) {
        try {
          for (;;) {
            const { value, done } = await reader.read();
            if (done) break;
            size += value.byteLength;
            if (size > MAX) {
              await reader.cancel();
              return new Response(null, { status: 413 });
            }
            for (let i = 0; i < value.byteLength; i += CHUNK) {
              sql.exec(
                "INSERT INTO parts(g,n,bytes) VALUES(?,?,?)",
                g,
                n++,
                value.slice(i, i + CHUNK).buffer as ArrayBuffer,
              );
            }
          }
        } finally {
          reader.releaseLock();
        }
      }
      const expires = ttl ? Date.now() + ttl * 1000 : 0;
      installed = this.db.transactionSync(() => {
        if (!fits()) return false;
        sql.exec(
          "INSERT OR REPLACE INTO retired(g,expires) SELECT generation,? FROM current",
          gcAt,
        );
        sql.exec(
          "INSERT OR REPLACE INTO current(id,generation,size,expires) VALUES(1,?,?,?)",
          g,
          size,
          expires,
        );
        sql.exec("DELETE FROM retired WHERE g=?", g);
        return true;
      });
      if (!installed) return new Response(null, { status: 412 });
      if (expires) await this.schedule(expires);
      return new Response(null, {
        status: 201,
        headers: { etag: '"' + g + '"', "x-studio-size": String(size) },
      });
    } finally {
      if (!installed) {
        this.db.transactionSync(() => {
          sql.exec("DELETE FROM parts WHERE g=?", g);
          sql.exec("DELETE FROM retired WHERE g=?", g);
        });
      }
    }
  }
}
export function createStateAdapters(
  ns: StudioNamespace,
): { state: StudioStateBucket; sessions: StudioSessionEnv["STUDIO_SITES"]; expiring:ExpiringStore } {
  const call = (key: string, method: string, headers: HeadersInit = {}, body?: string) =>
    ns.get(ns.idFromName(key)).fetch(
      new Request("https://studio-state.internal/record", {
        method,
        headers,
        ...(body !== undefined ? { body } : {}),
      }),
    );
  const info = (r: Response) => {
    if (!r.ok || !r.headers.has("etag") || !r.headers.has("x-studio-size")) {
      throw Error("Private storage unavailable");
    }
    return { size: Number(r.headers.get("x-studio-size")), httpEtag: r.headers.get("etag")! };
  };
  const state: StudioStateBucket = {
    async get(k) {
      const r = await call("site:" + k, "GET");
      if (r.status === 404) return null;
      return { ...info(r), body: r.body ?? new Blob([]).stream() };
    },
    async head(k) {
      const r = await call("site:" + k, "HEAD");
      return r.status === 404 ? null : info(r);
    },
    async put(k, v, opts) {
      const r = await call("site:" + k, "PUT", opts.onlyIf, v);
      return r.status === 412 ? null : info(r);
    },
  };
  return {
    state,
    expiring:{
      async get(k){const r=await call('ttl:'+k,'GET');if(r.status===404)return null;return {...info(r),body:r.body??new Blob([]).stream()};},
      async put(k,v,tag,expires){const ttl=Math.ceil((expires-Date.now())/1000);if(ttl<=0||ttl>30*86400)throw Error('Invalid record expiry');const h=new Headers(tag?{'if-match':tag}:{'if-none-match':'*'});h.set('x-studio-ttl',String(ttl));const r=await call('ttl:'+k,'PUT',h,v);if(r.status===412)return false;info(r);return true;},
      async remove(k){const r=await call('ttl:'+k,'DELETE');if(!r.ok)throw Error('Could not erase record');}
    },
    sessions: {
      async get(k) {
        const r = await call("session:" + k, "GET");
        if (r.status === 404) return null;
        if (!r.ok || info(r).size > 4096) throw Error("Private session unavailable");
        return r.text();
      },
      async put(k, v, o) {
        if (v.length > 4096) throw Error("Invalid private session");
        const r = await call("session:" + k, "PUT", {
          "if-none-match": "*",
          "x-studio-ttl": String(o.expirationTtl),
        }, v);
        if (!r.ok) throw Error("Cannot save session");
      },
      async delete(k) {
        const r = await call("session:" + k, "DELETE");
        if (!r.ok) throw Error("Cannot revoke session");
      },
    },
  };
}
