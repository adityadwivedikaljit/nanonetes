/**
 * nn-core/index — barrel re-exporting the framework surface.
 */

export { compile, Router, HttpError } from "./router.ts";
export { runChain, withRequestId, withLogger, withJsonBody, type Ctx, type Middleware, type Handler } from "./middleware.ts";
export {
  badRequest,
  validationFailed,
  unauthorized,
  forbidden,
  notFound,
  methodNotAllowed,
  payloadTooLarge,
  conflict,
  internal,
  toErrorResponse,
} from "./errors.ts";
export {
  validate,
  string,
  integer,
  isoDate,
  email,
  enumOf,
  bool,
  json,
  arrayOf,
  object,
  required,
  optional,
  type Schema,
  type Validated,
  type Issues,
} from "./validate.ts";
