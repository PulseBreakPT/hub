// One bounded policy, shared by navigation and catalogue consumers.
export const FRONTEND_POLICY = Object.freeze({
  catalogueBatch: 48, directoryBatch: 60, retainedPages: 40,
  warmIntentDelay: 140, restoreDeadline: 1800, keyboardInset: 120
});

export function rememberBounded(map, key, value, limit=FRONTEND_POLICY.retainedPages) {
  map.delete(key);
  map.set(key,value);
  if(map.size>limit)map.delete(map.keys().next().value);
}

export function mayWarm({ saveData=false, effectiveType='', deviceMemory=Infinity, hidden=false }={}) {
  return !hidden&&!saveData&&!['2g','slow-2g'].includes(effectiveType)&&deviceMemory>=2;
}

export function anchorId(hash) {
  if(!hash||hash==='#')return '';
  try{return decodeURIComponent(hash.slice(1));}catch{return '';}
}

export function pageWindow({ action, key, view, memory, step }) {
  const prior=memory.get(key);
  return action==='POP'&&prior?.view===view?prior.limit:step;
}

export function editableTarget(node) {
  return !!node?.closest?.('textarea,input:not([type]),input:is([type=text],[type=search],[type=email],[type=url],[type=password],[type=number],[type=tel]),[contenteditable]:not([contenteditable=false])');
}
