/**
 * nn-core/errors — one explicit error shape for the whole API:
 *   { "error": { "code": "machine_readable", "message": "human sentence" } }
 * `issues` appears ONLY on validation_failed: { field: [messages] }.
 * 500s never leak internals: the client sees a generic message; the detail
 * (with request id) goes to the worker log.
 */

export class HttpError extends Error {
  /**
   * @param {number} status HTTP status code
   * @param {string} code machine-readable, snake_case
   * @param {string} message human-readable, safe to show a client
   * @param {Record<string, string[]>} [issues] field → messages (validation only)
   */
  constructor(status, code, message, issues = undefined) {
    super(message);
    this.status = status;
    this.code = code;
    this.issues = issues;
  }
}

export const badRequest = (message, issues) => new HttpError(400, "bad_request", message, issues);
export const validationFailed = (issues) =>
  new HttpError(400, "validation_failed", "Request body failed validation.", issues);
export const unauthorized = (message = "Authentication required.") => new HttpError(401, "unauthorized", message);
export const forbidden = (message = "You do not have access to this resource.") => new HttpError(403, "forbidden", message);
export const notFound = (message = "Resource not found.") => new HttpError(404, "not_found", message);
export const methodNotAllowed = (allowed, message = "Method not allowed on this resource.") => {
  const e = new HttpError(405, "method_not_allowed", message);
  e.allowed = allowed;
  return e;
};
export const payloadTooLarge = (limitBytes) =>
  new HttpError(413, "payload_too_large", `Request body exceeds the ${limitBytes} byte limit.`);
export const conflict = (message = "This resource already exists in a conflicting state.") => new HttpError(409, "conflict", message);
export const internal = () => new HttpError(500, "internal_error", "Something went wrong on our side.");

/**
 * Serialize any thrown value to the exact contract Response.
 * @param {unknown} err
 * @param {string} [requestId]
 * @returns {Response}
 */
export function toErrorResponse(err, requestId) {
  const http = err instanceof HttpError ? err : internal();
  const body = { error: { code: http.code, message: http.message } };
  if (http.issues) body.error.issues = http.issues;
  const headers = { "content-type": "application/json; charset=utf-8" };
  if (requestId) headers["x-request-id"] = requestId;
  if (http.allowed) headers["allow"] = http.allowed.join(", ");
  return new Response(JSON.stringify(body), { status: http.status, headers });
}
