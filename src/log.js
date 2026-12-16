/* ============================================================
   DECISION LOG (side panel)
   ============================================================ */
let logOpen=false, logLast='';
function toggleLog(force){
  logOpen = (force===undefined)? !logOpen : force;
  document.body.classList.toggle('logopen', logOpen);
  g('declog').setAttribute('aria-hidden', logOpen?'false':'true');
  g('logtab').setAttribute('aria-expanded', logOpen?'true':'false');
  if(logOpen){ logLast=''; renderLog(); }
}
function lg(label, value, note, key){
  return `<div class="lg-item${key?' key':''}"><div class="lg-l">${key?'<span class="lg-star" title="High-impact decision">★</span>':''}${label}</div><div class="lg-v">${value}</div>${note?`<div class="lg-n">${note}</div>`:''}</div>`;
}
function lgSec(title, body){ return body? `<div class="lg-sec"><div class="lg-h">${title}</div>${body}</div>` : ''; }
function lgCarry(){
  const s=state.sel, p1=state.p1, out=[];
  if(!s.modality) return '';
  const m=MODALITIES[s.modality];
  const c=COMBO[m.combo];
  if(m.combo==='single') out.push('Single-entity combination product: device data goes into the BLA, so FDA asks more device questions.');
  if(m.combo==='copack') out.push('Co-packaged kit: you can rely on the syringe\'s existing clearance, with limited device questions.');
  if(m.combo==='none') out.push('Not a combination product, but patients supply their own syringe, which raises use-error risk and lowers uptake.');
  out.push(`Only about ${Math.round(m.uptake*100)}% of patients who need the therapy will be willing and able to use this presentation at home.`);
  if(m.techRisk && !state.flags.feasibility && !(state.review)) out.push('Needle-free injector: an unknown extra delay (0 to '+K.techRiskMax+' months) is still hidden until the submission resolves.');
  if(s.stab){ const sh=(typeof shelfNow==='function'&&state.review)?shelfNow():p1&&p1.shelf; if(sh&&sh<=12) out.push(`Shelf life is ${Math.round(sh)} months, so stock can expire in Phase III.`); if(s.stab!=='full') out.push('No excursion testing: doses left out of the refrigerator can become an issue in Phase III.'); }
  if(p1&&p1.residual!=null) out.push(`Residual-risk index ${Math.round(p1.residual*100)}: it drives your Phase III recall and adverse-event chances.`);
  if(state.test.acceptedFails>0) out.push(`You accepted ${state.test.acceptedFails} usability failure(s): this raises FDA information-request, adverse-event and recall chances.`);
  if(state.flags.presub) out.push('Pre-Submission meeting: lowers the FDA information-request and refuse-to-file chances.');
  if(state.flags.feasibility) out.push('Feasibility study: halves the needle-free injector\'s technology-risk delay.');
  if(state.review && state.review.hitStab) out.push('The stability finding cut your labeled shelf life in half.');
  if(state.p3 && state.p3.drugPivot) out.push('Your variant dose-update choice now shapes demand and supply for the rest of the run.');
  if(state.p3 && state.p3.marketExit) out.push('You missed the Day 180 deadline: you lost your market.');
  return lgSec('What carries forward', '<ul class="lg-carry">'+out.map(x=>`<li>${x}</li>`).join('')+'</ul>');
}
function buildLog(){
  const s=state.sel, p1=state.p1; let h='';
  if(!s.modality && !state.p3){ return '<div class="lg-empty">Your decisions will appear here as you make them. Starred items are the ones that shape most of what happens later.</div>'; }
  /* Phase I */
  let a='';
  if(s.modality){ const m=MODALITIES[s.modality]; a+=lg('Delivery presentation', m.name, `Uptake ${Math.round(m.uptake*100)}% · use-error multiplier ${m.hfMult}x`, true); a+=lg('Product type', COMBO[m.combo].label+(COMBO[m.combo].cfr?' ('+COMBO[m.combo].cfr+')':''), '', true); }
  if(s.pathway){ const pw=PATHWAYS[s.pathway]; a+=lg('Regulatory pathway', pw.name, `${pw.type==='temporary'?'Temporary authority':'Permanent licensure'} · about ${K[pw.monthsK]} months`, true); }
  if(s.modality){
    const m=MODALITIES[s.modality]; let rows='';
    COMP_ORDER.forEach(c=>{
      if(m.locks && m.locks.includes(c)){ rows+=lg(COMPS[c].label,'Not applicable'); return; }
      const k=s.comps[c]; if(!k) return; const o=COMPS[c].opts.find(x=>x.k===k); if(o) rows+=lg(COMPS[c].label, o.n, c==='needle'?undefined:undefined);
    });
    a+=rows;
  }
  if(s.drug) a+=lg('Drug–device compatibility', DRUGPLANS[s.drug].name, s.drug==='asis'?'Higher chance of a late compatibility problem':'', s.drug==='asis');
  if(s.stab){ const st=STABPLANS[s.stab]; a+=lg('Stability program', st.name, `Shelf life ${K[st.shelfK]} months`, true); }
  if(s.mfg) a+=lg('Manufacturing', MFG[s.mfg].name, '', false);
  if(s.modality && typeof riskGameScore==='function'){ const rg=riskGameScore(s); if(rg.decided) a+=lg('Risk analysis', `${rg.pts} of 10 points spent on ${rg.decided} of ${rg.total} hazards`, p1&&p1.residual!=null?`Residual-risk index ${Math.round(p1.residual*100)}`:'', true); }
  h+=lgSec('Phase I · Design', a);
  /* Phase II */
  let b='';
  if(state.test.run){
    const r=state.test.res||[]; const f=r.filter(x=>x.status==='fail').length, w=r.filter(x=>x.status==='watch').length;
    b+=lg('Usability test', `${state.test.rounds||1} round(s): ${f} fail, ${w} watch, ${r.length-f-w} pass`, state.test.acceptedFails?`You accepted ${state.test.acceptedFails} failure(s)`:(state.test.designFixed||state.test.labelFixed?'You fixed the design or labeling':''), state.test.acceptedFails>0);
  }
  const pv=PIVOTS.filter(p=>state.flags[p.id]&&(!p.only||p.only===s.modality)); if(pv.length) b+=lg('Pivots taken', pv.map(p=>p.title).join('<br>'), '', pv.some(p=>p.id==='presub'||p.id==='feasibility'));
  MSGS_P2.forEach(m=>{ const a2=state.msgsP2[m.id]; if(a2!=null) b+=lg('Reply to '+m.from, m.replies[a2].t, m.replies[a2].fb); });
  if(state.review){ state.review.log.forEach(x=>{ b+=lg(x.h, x.p, '', x.t==='bad'); }); }
  h+=lgSec('Phase II · Build and test', b);
  /* Phase III */
  const P3=state.p3; let c='';
  if(P3){
    if(P3.sub) c+=lg('BLA filing', PATHWAYS[P3.sub.k].name+(P3.refused?(P3.refiled?' (refused, refiled)':' (refused for filing)'):''), '', true);
    (P3.hist||[]).forEach(x=>{ c+=lg(`${x.epoch} · ${x.title}`, x.choice, x.fb, false); });
    P3.results.forEach(r=>{ c+=lg(`${r.label} result`, `Served ${Math.round(r.served).toLocaleString()} of ${Math.round(r.demand).toLocaleString()} · ${r.ae} adverse events${r.recall?` · Class ${r.recall} recall`:''}`); });
  }
  h+=lgSec('Phase III · Operations', c);
  return lgCarry()+h;
}
function renderLog(){
  const html=buildLog(); if(html===logLast) return; logLast=html; g('declog-body').innerHTML=html;
}
setInterval(()=>{ if(logOpen) renderLog(); }, 800);
