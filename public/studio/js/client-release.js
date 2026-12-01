// A release is a separate site-level operation. Never derive a destination from
// the directory slug, and never treat the draft preview as a public URL.
(() => {
  'use strict';
  const {request, production} = window.StudioClientAPI;
  const $ = id => document.getElementById(id);
  const token = value => typeof value === 'string' && !!value.trim();
  const rollbackTarget = state => state.previous || 'No Studio release (original routing)';
  function target(value) {
    if (typeof value !== 'string') return null;
    try { const url = new URL(value); return url.protocol === 'https:' && !url.username && !url.password ? url.href : null; }
    catch { return null; }
  }
  window.setupClientRelease = ({id, siteName, dirty, onAuth, onStatus}) => {
    if (!production) return;
    const dialog = $('release-dialog'), query = '?' + new URLSearchParams({id});
    let state = null, action = null, busy = false;
    function paint() {
      const url = target(state?.liveUrl);
      $('release-target').textContent = url || (state ? 'No mapped live destination' : 'Not verified');
      $('release-current').textContent = state?.current || (state ? 'No Studio release' : '—');
      $('release-previous').textContent = state?.current ? rollbackTarget(state) : state ? 'None available' : '—';
      $('release-choice').hidden = !!action;
      $('release-confirmation').hidden = !action;
      const blocked = busy || !state || !url || dirty();
      $('release-publish').disabled = blocked || !token(state?.draftRevision);
      $('release-rollback').disabled = blocked || !state?.current;
      $('release-close').disabled = $('release-refresh').disabled = $('release-confirm').disabled = $('release-back').disabled = busy;
    }
    async function readState() {
      const data = await request('/api/client-publication' + query);
      if (!token(data.revision) || !token(data.draftRevision) ||
          !(data.current === null || token(data.current)) || !(data.previous === null || token(data.previous))) {
        throw Error('The server did not return complete release information. Refresh before releasing.');
      }
      return data;
    }
    function guidance() {
      if (!target(state.liveUrl)) return 'This site has no verified live destination. You can save drafts, but publishing and rollback are unavailable.';
      if (dirty()) return 'Save your draft and resolve any conflicts before changing the live site.';
      return 'Publishing sends the saved site draft, including its other pages, to this destination. Rollback changes the live site only.';
    }
    function failure(error) {
      action = null; state = null;
      if (error.auth) { dialog.close(); onAuth(error); }
      return error.message;
    }
    async function refresh() {
      if (busy) return;
      busy = true; state = action = null; paint(); $('release-note').textContent = 'Checking the saved draft and live destination…';
      try { state = await readState(); $('release-note').textContent = guidance(); }
      catch (e) { $('release-note').textContent = failure(e); }
      finally { busy = false; paint(); }
    }
    function confirmStep(kind) {
      if (busy || !state || dirty() || !target(state.liveUrl)) return;
      action = kind;
      $('release-question').textContent = kind === 'publish'
        ? `Publish the saved draft (${state.draftRevision}) for ${siteName()} to ${target(state.liveUrl)}? Visitors to that destination will see the published version.`
        : state.previous ? `Roll back ${siteName()} at ${target(state.liveUrl)} to release ${state.previous}? This replaces its current release, not your draft.`
        : `Remove the only Studio release of ${siteName()} at ${target(state.liveUrl)}? No Studio version will be served there; your saved draft is kept.`;
      $('release-confirm').textContent = kind === 'publish' ? 'Confirm publish' : 'Confirm rollback';
      paint(); $('release-back').focus();
    }
    async function mutate() {
      if (busy || !action || !state || dirty() || !target(state.liveUrl)) return;
      const kind = action, old = state, data = {revision:old.revision};
      if (kind === 'publish') data.draftRevision = old.draftRevision;
      busy = true; paint(); $('release-note').textContent = kind === 'publish' ? 'Publishing the saved site…' : 'Restoring the previous release…';
      let accepted = false;
      try {
        if(kind==='publish' && old.mediaCount>4){
          let done=false;
          for(let batch=0;batch<32 && !done;batch++){
            const part=await request('/api/client-prepare'+query,{method:'POST',data:{draftRevision:old.draftRevision}});
            if(part.ok!==true || typeof part.done!=='boolean')throw Error('Could not verify release media.');
            done=part.done;$('release-note').textContent=`Preparing site media · ${part.prepared} of ${part.total}`;
          }
          if(!done)throw Error('Release media is not ready. Review before retrying.');
        }
        const result = await request('/api/client-' + kind + query, {method:'POST', data});
        accepted = result.ok === true;
        if (!accepted || !token(result.revision) || (kind === 'publish' ? !token(result.current) : result.current !== old.previous)) throw Error('No matching release receipt was returned.');
        state = await readState(); action = null;
        const confirmed = state.revision === result.revision && state.current === result.current && state.liveUrl === old.liveUrl;
        const feedback = confirmed ? (kind === 'publish' ? 'Publication confirmed.' : 'Rollback confirmed.') : 'The release changed again. Review the current state below.';
        $('release-note').textContent = feedback + ' ' + guidance(); onStatus(feedback);
      } catch (e) {
        const message = failure(e);
        $('release-note').textContent = accepted ? `The server accepted the request, but its resulting release could not be verified. ${message} Refresh before trying again.` : `${message} Refresh and review the release before trying again.`;
        if (!e.auth) onStatus(accepted ? 'Release requested; resulting state not yet verified.' : 'Release not confirmed. Review the site release for details.');
      } finally { busy = false; paint(); }
    }
    $('release-open').onclick = () => { $('release-site').textContent = siteName(); dialog.showModal(); refresh(); };
    $('release-close').onclick = () => dialog.close();
    dialog.oncancel = e => { if (busy) e.preventDefault(); };
    $('release-refresh').onclick = refresh;
    $('release-publish').onclick = () => confirmStep('publish');
    $('release-rollback').onclick = () => confirmStep('rollback');
    $('release-back').onclick = () => { const old = action; action = null; paint(); $('release-' + old).focus(); };
    $('release-confirm').onclick = mutate;
  };
})();
