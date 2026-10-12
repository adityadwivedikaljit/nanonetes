/**
 * env.ts — the worker's bindings, typed in-repo (zero-dep: exactly the
 * surface the Workers runtime gives us, nothing more).
 */

export interface D1Result<T> {
  results?: T[];
  meta?: { changes?: number | null };
}

export interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  all<T = Record<string, unknown>>(): Promise<D1Result<T>>;
  run(): Promise<D1Result<unknown>>;
}

export interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
}
export interface D1Database {
  prepare(sql: string): D1PreparedStatement;
  batch(statements: D1PreparedStatement[]): Promise<unknown>;
}

export interface KVNamespaceListResult {
  keys: { name: string }[];
  list_complete?: boolean;
}

export interface KVNamespace {
  get(key: string): Promise<string | null>;
  put(key: string, value: string, opts?: { expirationTtl?: number }): Promise<void>;
  delete(key: string): Promise<void>;
  list(opts?: { prefix?: string }): Promise<KVNamespaceListResult>;
}

/** The nanonetes-api worker's bindings (wrangler.toml). */
export interface Env {
  DB: D1Database;
  SESSIONS: KVNamespace;
  FIREBASE_PROJECT_ID: string;
  /** Comma-separated extra CORS origins (deploy-time config). */
  ALLOWED_ORIGINS?: string;
}
