/**
 * nn-core/errors — one explicit error shape for the whole API:
 *   { "error": { "code": "machine_readable", "message": "human sentence" } }
 * `issues` appears ONLY on validation_failed: { field: [messages] }.
 * 500s never leak internals: the client sees a generic message; the detail
 * (with request id) goes to the worker log.
 */

export class HttpError extends Error {
  readonly status: number;
  readonly code: string;
  /**
   * validation_failed payload. Historically TWO shapes ship: {field: [msgs]}
   * from validate() and bare string arrays from a few hand-thrown sites —
   * the port preserves both; unknown is the honest type.
   */
  readonly issues?: unknown;
  /** methodNotAllowed carries the Allow list (toErrorResponse sets the header). */
  allowed?: string[];

  constructor(status: number, code: string, message: string, issues?: unknown) {
    super(message);
    this.status = status;
    this.code = code;
    this.issues = issues;
  }
}

export const badRequest = (message: string, issues?: unknown) =>
  new HttpError(400, "bad_request", message, issues);
export const validationFailed = (issues: unknown) =>
  new HttpError(400, "validation_failed", "Request body failed validation.", issues);
export const unauthorized = (message = "Authentication required.") => new HttpError(401, "unauthorized", message);
export const forbidden = (message = "You do not have access to this resource.") => new HttpError(403, "forbidden", message);
export const notFound = (message = "Resource not found.") => new HttpError(404, "not_found", message);
export const methodNotAllowed = (allowed: string[], message = "Method not allowed on this resource.") => {
  const e = new HttpError(405, "method_not_allowed", message);
  e.allowed = allowed;
  return e;
};
export const payloadTooLarge = (limitBytes: number) =>
  new HttpError(413, "payload_too_large", `Request body exceeds the ${limitBytes} byte limit.`);
export const conflict = (message = "This resource already exists in a conflicting state.") =>
  new HttpError(409, "conflict", message);
export const internal = () => new HttpError(500, "internal_error", "Something went wrong on our side.");

/** Serialize any thrown value to the exact contract Response. */
export function toErrorResponse(err: unknown, requestId?: string): Response {
  const http = err instanceof HttpError ? err : internal();
  const body: { error: { code: string; message: string; issues?: unknown } } = {
    error: { code: http.code, message: http.message },
  };
  if (http.issues) body.error.issues = http.issues;
  const headers: Record<string, string> = { "content-type": "application/json; charset=utf-8" };
  if (requestId) headers["x-request-id"] = requestId;
  if (http.allowed) headers["allow"] = http.allowed.join(", ");
  return new Response(JSON.stringify(body), { status: http.status, headers });
}
