// shared/webnetes/errors.ts — the error kernel (D of SOLID): a zero-import
// leaf both families depend on. The components contract and the engine alike
// import from HERE; no contract ever reaches into the engine facade again.

export class WebnetesError extends Error {}

export function fail(detail: string): never {
  throw new WebnetesError(detail);
}
