// Visitor output uses the clean composer, never the editor-wired canvas document.
(() => {
  // The legacy model canvas belongs to local projects. Production sites need
  // an explicit directory identity before they can be edited or released.
  if (document.querySelector('meta[name="studio-mode"][content="production"]')) {
    location.replace('/?new=1');
    return;
  }
  const S = window.Studio;
  const preview = document.querySelector('#draft-preview');
  const frame = preview.querySelector('iframe');
  const download = document.querySelector('#tm-export');
  const status = (reason) => S.flash(reason instanceof Error ? reason.message : String(reason));
  if (document.querySelector('meta[name="studio-mode"][content="local"]')) {
    const publish = document.querySelector('#btn-save');
    publish.textContent = 'Publish locally';
    publish.title = 'Write this site to the local project store. Nothing is deployed.';
    document.querySelector('#ds-connect').hidden = true;
  }

  preview.querySelector('button').addEventListener('click', () => preview.close());
  preview.addEventListener('close', () => frame.removeAttribute('srcdoc'));
  S.preview = async () => {
    try {
      frame.srcdoc = await S.exportHTML();
      if (!preview.open) preview.showModal();
    } catch (error) { status(error); }
  };

  function dataURL(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
    });
  }

  // Only fetch immutable local media, not arbitrary URLs found in authored markup.
  // Leave intentional remote links and remote media as authored. Fail the download
  // rather than silently giving the author a page missing a required local file.
  async function embedCanonAssets(html) {
    const asset = /\/studio\/canon-data\/assets\/[\da-f]{16,64}\.[a-z0-9]{1,8}\b/gi;
    const embedded = new Map();
    for (const path of new Set(html.match(asset))) {
      const response = await fetch(path, { credentials: 'omit', redirect: 'error' });
      if (!response.ok) throw new Error('Could not embed component media (' + response.status + '): ' + path);
      const blob = await response.blob();
      if (!/^(image\/|audio\/|video\/|font\/|application\/(?:font-|octet-stream|vnd.ms-fontobject))/.test(blob.type)) {
        throw new Error('Unexpected component media format: ' + path);
      }
      embedded.set(path, await dataURL(blob));
    }
    return html.replace(asset, (path) => embedded.get(path));
  }

  download.addEventListener('click', async () => {
    download.disabled = true;
    document.querySelector('#top-more').open = false;
    S.flash('Preparing page HTML…');
    try {
      const html = await embedCanonAssets(await S.exportHTML());
      const url = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }));
      const link = document.createElement('a');
      link.download = (document.querySelector('#slug-input').value.trim().replace(/[^a-z0-9~-]/gi, '-') || 'webnetes-page') + '.html';
      link.href = url;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      S.flash('Page HTML ready · packaged component media embedded');
    } catch (error) { status(error); }
    finally { download.disabled = false; }
  });
})();
