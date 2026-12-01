// Encrypted, per-account recovery is a supplement to server autosave, never a publication or a save receipt.
(() => {
  const bytes=new TextEncoder(),text=new TextDecoder();
  const done=(tx)=>new Promise((ok,no)=>{tx.oncomplete=ok;tx.onerror=tx.onabort=()=>no(tx.error||Error('Storage unavailable'));});
  async function open(id,path){const r=await fetch('/member/recovery',{credentials:'same-origin',cache:'no-store'});if(!r.ok)throw Error('Recovery key unavailable');const d=await r.json();const key=await crypto.subtle.importKey('raw',Uint8Array.from(d.key.match(/../g),p=>parseInt(p,16)),{name:'AES-GCM'},false,['encrypt','decrypt']);
    const db=await new Promise((ok,no)=>{const req=indexedDB.open('webnetes-draft-recovery-v1',1);req.onupgradeneeded=()=>{const s=req.result.createObjectStore('drafts',{keyPath:'id'});s.createIndex('scope','scope');};req.onsuccess=()=>ok(req.result);req.onerror=()=>no(req.error);});
    const scope=d.workspaceId+':'+id+':'+path, extra=bytes.encode(scope);const handle=scope+':'+crypto.randomUUID();let seq=0;
    async function remove(k){const tx=db.transaction('drafts','readwrite');tx.objectStore('drafts').delete(k);await done(tx);}
    return {async write(value){const v=++seq,iv=crypto.getRandomValues(new Uint8Array(12)),data=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:extra},key,bytes.encode(JSON.stringify(value)));if(v!==seq)return;const tx=db.transaction('drafts','readwrite');tx.objectStore('drafts').put({id:handle,scope,iv,data,at:Date.now()});await done(tx);}, async clear(){++seq;await remove(handle);}, async latest(){const rows=await new Promise((ok,no)=>{const q=db.transaction('drafts').objectStore('drafts').index('scope').getAll(scope);q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error);});for(const row of rows.sort((a,b)=>b.at-a.at)){if(row.id===handle)continue;try{const v=JSON.parse(text.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:row.iv,additionalData:extra},key,row.data)));return {value:v,remove:()=>remove(row.id)};}catch{/* unreadable data is never applied */}}return null;}};
  }
  window.StudioRecovery={open};
})();
