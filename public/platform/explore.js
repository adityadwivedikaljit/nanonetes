// These instruments explain public records and version boundaries. No visitor input is persisted.
for(const example of document.querySelectorAll('[data-comparison]')){
  const control=example.querySelector('.choice-line');
  const buttons=[...control.querySelectorAll('[data-pick]')], panes=[...example.querySelectorAll('[data-case]')];
  function pick(i){
    buttons.forEach((btn,n)=>btn.setAttribute('aria-pressed',String(n===i)));
    panes.forEach((pane,n)=>{pane.hidden=n!==i;});
  }
  buttons.forEach((btn,i)=>{
    btn.addEventListener('click',()=>pick(i));
    btn.addEventListener('keydown',e=>{
      const next={ArrowLeft:(i+buttons.length-1)%buttons.length,ArrowRight:(i+1)%buttons.length,Home:0,End:buttons.length-1}[e.key];
      if(next===undefined)return;e.preventDefault();pick(next);buttons[next].focus();
    });
  });
  if(buttons.length){pick(0);control.hidden=false;}
}

const flanker=document.querySelector('#instruments [data-trial]');
if(flanker){
  const log=document.createElement('div'), label=document.createElement('p'), list=document.createElement('ol');
  log.className='trial-log';label.className='instrument-label';label.textContent='Your last five practice responses';
  list.setAttribute('aria-label','Recent practice responses');log.append(label,list);log.hidden=true;flanker.append(log);
  flanker.addEventListener('click',e=>{
    const button=e.target.closest('[data-direction]');if(!button)return;
    const arrows=[...flanker.querySelector('.stimulus').textContent].filter(s=>s==='←'||s==='→');
    if(arrows.length!==5)return;
    const conflict=arrows.some(s=>s!==arrows[2]), correct=arrows[2]===(button.dataset.direction==='left'?'←':'→');
    const row=document.createElement('li'), word=document.createElement('strong');word.textContent=correct?'Matched':'Missed';
    row.append(word,document.createTextNode(conflict?' · conflicting arrows':' · agreeing arrows'));list.prepend(row);
    if(list.children.length>5)list.lastElementChild.remove();log.hidden=false;
  },{capture:true});
}

const draft=document.querySelector('#publication [data-draft-example]');
if(draft){
  const input=draft.querySelector('[data-draft-title]'), live=draft.querySelector('dd:not([data-example-preview])');
  const original=input.value, actions=document.createElement('div'), confirm=document.createElement('button'), reset=document.createElement('button'), status=document.createElement('output');
  actions.className='response';confirm.type=reset.type='button';confirm.textContent='Apply to sample only';reset.textContent='Reset sample';status.setAttribute('aria-live','polite');
  actions.append(confirm,reset);draft.append(actions,status);
  confirm.addEventListener('click',()=>{live.textContent=input.value.trim()||'Untitled';status.textContent='Sample updated. No site was published.';});
  reset.addEventListener('click',()=>{input.value=original;input.dispatchEvent(new Event('input'));live.textContent=original;status.textContent='Sample restored.';});
}
