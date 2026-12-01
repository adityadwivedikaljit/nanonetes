// Shared by the directory and native editor. The mode is set by the serving shell,
// never by a query parameter, browser storage, or a failed production request.
(() => {
  'use strict';
  const production = !!document.querySelector('meta[name="studio-mode"][content="production"]');
  const member = !!document.querySelector('meta[name="studio-scope"][content="member"]');
  class RequestError extends Error {
    constructor(message, status = 0) { super(message); this.status = status; }
    get auth() { return production && (this.status === 401 || (!member && this.status === 403)); }
  }
  async function request(path, {method = 'GET', data, source, contentType, revision} = {}) {
    let response;
    try {
      if(member && path.startsWith('/api/client-'))path='/member'+path;
      response = await fetch(path, {
        method, mode: 'same-origin', credentials: 'same-origin', redirect: 'manual', cache: 'no-store',
        headers: { Accept: 'application/json', ...(source !== undefined ? {'Content-Type': contentType, 'If-Match': `"${revision}"`} : data !== undefined && {'Content-Type': 'application/json'}) },
        body: source ?? (data !== undefined ? JSON.stringify(data) : undefined), signal: AbortSignal.timeout(45000),
      });
    } catch {
      throw new RequestError(method === 'GET' ? 'Could not reach Studio. Check your connection and try again.' : 'No confirmation from Studio. Check the saved state before retrying.');
    }
    if (production && (response.type === 'opaqueredirect' || response.status === 401 || (!member && response.status === 403) ||
        (response.ok && /text\/html/i.test(response.headers.get('content-type') || '')))) {
      throw new RequestError(response.status === 403 ? (member?'This action is not permitted for this account.':'Administrator access is required.') : 'Your Studio session has expired.', response.status === 403 ? 403 : 401);
    }
    const result = await response.json().catch(() => null);
    if (!response.ok || !result || typeof result !== 'object' || result.ok === false) {
      const detail = typeof result?.error === 'string' && result.error.trim();
      throw new RequestError(detail || `Studio could not confirm this request (HTTP ${response.status}).`, response.status);
    }
    return result;
  }
  window.StudioClientAPI = {production, request};
})();
