/* ============================================================
   STATE & HELPERS
   ============================================================ */
const state = {
  playerName:'', cur:0, prev:0, seed:(Date.now() ^ 0x9e3779b9)>>>0,
  sel:{modality:null, strategy:null, pathway:null, predicate:null, drug:null, stab:null, mfg:null,
       comps:{power:null, ui:null, safety:null, needle:null}, dcPct:12, hfPct:6, risk:{}},
  p1:null,
  gauges:{fda:50, clinician:55, patient:50, investor:100, supply:50},
  flags:{feasibility:false, presub:false, training:false, aerprep:false, stockpile:false, secondSource:false, overpromise:false, bridge:false},
  extra:{capex:0, months:0},
  test:{run:false, res:[], designFixed:false, labelFixed:false, resolved:false, acceptedFails:0, rounds:0},
  msgsP2:{},
  review:null,
  p3:null,
  scores:null
};
function clamp(v,a,b){ return Math.max(a, Math.min(b, v)); }
function rnd(){ /* mulberry32 */
  state.seed = (state.seed + 0x6D2B79F5)>>>0;
  let t = state.seed;
  t = Math.imul(t ^ t>>>15, t | 1);
  t ^= t + Math.imul(t ^ t>>>7, t | 61);
  return ((t ^ t>>>14)>>>0) / 4294967296;
}
function binom(n,p){ let c=0; for(let i=0;i<n;i++) if(rnd()<p) c++; return c; }
function poisson(l){ if(l<=0) return 0; if(l>30){ const g=(rnd()+rnd()+rnd()+rnd()+rnd()+rnd()-3)*Math.sqrt(2); return Math.max(0, Math.round(l+g*Math.sqrt(l))); }
  const L=Math.exp(-l); let k=0, p=1; do{ k++; p*=rnd(); }while(p>L); return k-1; }
function money(v){ return '$'+(Math.round(v*10)/10).toFixed(1)+'M'; }
function g(id){ return document.getElementById(id); }
function gaugeAdd(k,d){ state.gauges[k] = clamp(state.gauges[k]+d,0,100); }
function applyFx(fx){ if(!fx) return; Object.entries(fx).forEach(([k,v])=>{
  if(k==='capex') state.extra.capex += v; else if(k==='months') state.extra.months += v; else gaugeAdd(k,v); }); }

const PHASE_NAMES = ['Brief','I · Design','II · Build & Test','III · Operations','IV · Debrief'];
function renderRail(active){
  let html = '<span class="rail-brand">REGULATORY SIMULATOR</span>';
  PHASE_NAMES.forEach((n,i)=>{
    const cls = i===active ? 'active' : (i<active ? 'done' : '');
    html += `<div class="rail-step ${cls}"><span class="dot"></span>${n}</div>`;
    if(i<PHASE_NAMES.length-1) html += '<div class="rail-sep"></div>';
  });
  html += '<button class="btn small ghost" style="margin-left:auto; white-space:nowrap;" onclick="showData()">Data &amp; sources</button>';
  g('railwrap').innerHTML = html;
}
function goPhase(n){
  document.querySelectorAll('.phase').forEach(p=>p.classList.add('hidden'));
  g('phase'+n).classList.remove('hidden');
  state.cur = n;
  renderRail(n);
  updateClock();
  window.scrollTo({top:0, behavior:'instant'});
}
function showData(){
  state.prev = state.cur;
  document.querySelectorAll('.phase').forEach(p=>p.classList.add('hidden'));
  g('phaseD').classList.remove('hidden');
  renderDataPage();
  window.scrollTo({top:0, behavior:'instant'});
}
function closeData(){ goPhase(state.prev); }

/* ============================================================
   CLOCK (calendar + budget)
   ============================================================ */
function updateClock(){
  const el = g('clock');
  if(state.cur===0 || state.cur===4){ el.classList.add('hidden'); return; }
  el.classList.remove('hidden');
  const p1 = state.p1 || computeP1();
  let dateTxt, weeks;
  if(state.cur===3 && state.p3 && state.p3.curM!=null){
    dateTxt = monthLabel(state.p3.curM); weeks = Math.round(state.p3.curM*4.35);
  } else { dateTxt = 'Mar 2020'; weeks = 0; }
  const launchM = state.cur>=2 ? launchMonthNow() : p1.months;
  const spent = p1.capex + state.extra.capex;
  const envl = currentEnvelope();
  let extra = '';
  if(state.cur===3 && state.p3 && state.p3.transDay!=null){
    const dl = {0:180, 90:90, 180:0}[state.p3.transDay];
    extra = `<div class="ck"><span>Days to Day 180 (${K.day180})</span><b class="${dl<=90?'warnc':''}">${dl}</b></div>`;
  }
  el.innerHTML = `<div class="wrap ckwrap">
    <div class="ck"><span>Sim date</span><b>${dateTxt}</b></div>
    <div class="ck"><span>Elapsed</span><b>${weeks} wk</b></div>
    <div class="ck"><span>${state.cur>=2?'Launch':'Est. launch'}</span><b>${monthLabel(launchM)}</b></div>
    <div class="ck"><span>Capex</span><b class="${spent>envl?'warnc':''}">${money(spent)} / ${money(envl)}</b></div>
    <div class="ck"><span>FDA conf.</span><b>${Math.round(state.gauges.fda)}</b></div>
    <div class="ck"><span>Clinician trust</span><b>${Math.round(state.gauges.clinician)}</b></div>${extra}</div>`;
}

/* ============================================================
   MODEL: PHASE I COMPUTATION
   ============================================================ */
function stratFactor(){ return {new:1, modify:0.5, reuse:0}[state.sel.strategy] ?? 1; }
function compAgg(sel){
  sel = sel || state.sel;
  const out = {costPct:0, months:0, hf:1, sw:0, chip:0, risk:1, ae:1, flex:0};
  const mm = sel.modality ? MODALITIES[sel.modality] : null, locks = mm ? mm.locks : [];
  if(mm && mm.flexFree) out.flex = 1;
  if(sel.strategy==='reuse') return out;
  const f = sel.strategy==='modify' ? 0.5 : 1;
  COMP_ORDER.forEach(c=>{
    if(locks.includes(c)) return;
    const o = COMPS[c].opts.find(x=>x.k===sel.comps[c]);
    if(!o) return;
    out.costPct += o.cost; out.months += o.months*f; out.hf *= o.hf; out.sw += o.sw; out.chip += o.chip; out.risk *= o.risk;

  });
  return out;
}
function devCostBase(sel){
  const s=sel.strategy, p=sel.pathway;
  if(!s||!p) return 0;
  if(s==='new') return K.dev510k;
  if(s==='modify'){ const b=K.dev510k*K.modFrac; return b*0.6; }
  return K.reuseCost;
}
function devMonthsBase(s){ return {new:K.devMonthsNew, modify:K.devMonthsModify, reuse:K.devMonthsReuse}[s]; }
function feeFor(p){ return (p==='blaPriority'||p==='blaStandard') ? K.feeBLA : 0; }
function riskGameScore(sel){
  const hz = HAZARDS[sel.modality]; if(!hz) return {residual:1, pts:0, decided:0};
  let num=0, den=0, pts=0, decided=0;
  hz.forEach((h,i)=>{ const lv=sel.risk[i]; den += h[1]; if(lv){ decided++; num += h[1]*RISK_LEVELS[lv].f; pts += RISK_LEVELS[lv].pts; } else num += h[1]*1.0; });
  return {residual: den? num/den : 1, pts, decided, total:hz.length};
}
function computeP1(){
  const sel = state.sel, mod = MODALITIES[sel.modality||'autoinjector'];
  const cm = compAgg(sel);
  const burn = K.dev510k/K.devMonthsNew;
  const fm = {new:1, modify:0.5, reuse:0.4}[sel.strategy] || 1;
  const base = devCostBase(sel) * (1 + (mod.costMult-1)*fm);
  const devMonths = sel.strategy ? Math.max(0.5, devMonthsBase(sel.strategy) + mod.devAdd*fm) : 0;
  const program = base * (1 + ((sel.dcPct-K.dcTypical)+(sel.hfPct-K.hfTypical))/100);
  const drug = sel.drug ? DRUGPLANS[sel.drug] : null;
  const pred = predicateFor(sel);
  const mfg = sel.mfg ? MFG[sel.mfg] : null;
  const compNRE = cm.months * burn;
  const fee = feeFor(sel.pathway);
  const mfgCapex = mfg ? K[mfg.capexK] : 0;
  const stab = sel.stab ? STABPLANS[sel.stab] : null;
  const capex = program + (stab?stab.cost:0) + (drug?drug.cost:0) + (pred?pred.cost:0) + compNRE + mfgCapex + fee;
  const pathObj = sel.pathway ? PATHWAYS[sel.pathway] : null;
  const review = pathObj ? K[pathObj.monthsK] : 0;
  const months = devMonths + cm.months + (drug?drug.months:0) + (stab?stab.months:0) + (pred?pred.months:0) + review + (mfg?mfg.monthsAdd:0);
  const unitCost = K[mod.uc] * clamp(1 + cm.costPct/100, 0.75, 2.2);
  const capPerMonth = mfg ? K[mfg.capK]*mod.capScale : 0;
  const rg = riskGameScore(sel);
  const residual = clamp(rg.residual * cm.risk, 0.05, 1.4);
  return {modality:sel.modality, strategy:sel.strategy, pathway:sel.pathway, pathwayType: pathObj?pathObj.type:null,
    stabCost:stab?stab.cost:0, stabMonths:stab?stab.months:0, shelf:stab?K[stab.shelfK]:0, stabRisk: stab?clamp(stab.risk*STABMULT[mod.combo],0,0.9):0,
    program, base, drugCost:drug?drug.cost:0, predCost:pred?pred.cost:0, compNRE, mfgCapex, fee, capex, review, months, unitCost, capPerMonth,
    cm, rg, residual, devMonths, drugRisk: drug?clamp(drug.risk+mod.drugFit,0,0.9):0, ramp: mfg?K[mfg.rampK]:1};
}
function predicateFor(sel){ return null; }
function needsPredicate(){ return false; }

/* ============================================================
   PHASE I UI
   ============================================================ */
function dots(n,c){ let h='<span class="dots">'; for(let i=1;i<=5;i++) h+=`<i style="background:${i<=n?c:'#DCE9EE'}"></i>`; return h+'</span>'; }
function renderModalityGrid(){
  g('modality-grid').innerHTML = Object.values(MODALITIES).map(m=>`
    <div class="choice ${state.sel.modality===m.key?'selected':''}" onclick="selectModality('${m.key}')">
      <div class="device-art">${DEVICE_ICONS[m.icon]}</div>
      <div class="ctitle">${m.name}</div>
      <div class="cmeta">${m.riskClass}</div>
      <div class="ratings"><div><span>Ease for patients</span>${dots(m.ease,'#0A7C8C')}</div><div><span>Technical &amp; regulatory effort</span>${dots(m.effort,'#C98A1B')}</div><div><span>Expected patient uptake</span><b>${Math.round(m.uptake*100)}%</b></div></div>
      <div class="cfact">${m.fact}</div>
    </div>`).join('');
}
function selectModality(k){
  if(state.sel.modality!==k){ state.sel.risk={}; }
  state.sel.modality=k;
  const ok = MODALITIES[k].paths;
  if(state.sel.pathway && !ok.includes(state.sel.pathway)){ state.sel.pathway=null; state.sel.strategy=null; }
  else if(state.sel.pathway){ state.sel.strategy=strategyFor(state.sel.pathway,k); if(state.sel.strategy==='reuse') COMP_ORDER.forEach(c=>state.sel.comps[c]='a'); }
    renderAllP1();
}
function normalizeComps(){ const m=state.sel.modality?MODALITIES[state.sel.modality]:null; if(m) m.locks.forEach(c=>state.sel.comps[c]='a'); }
function renderPathwayGrid(){
  const mm = state.sel.modality ? MODALITIES[state.sel.modality] : null;
  if(!mm){ g('pathway-grid').innerHTML = '<div class="paper" style="grid-column:1/-1;">Choose a delivery presentation above. This list then shows only the regulatory pathways that apply to it.</div>'; return; }
  g('pathway-grid').innerHTML = (mm.pathNote?`<div class="paper" style="grid-column:1/-1;">${mm.pathNote}</div>`:'') + Object.values(PATHWAYS).filter(p=>mm.paths.includes(p.key)).map(p=>{
    const ok = true, st = null;
    const months = K[p.monthsK];
    const fee = feeFor(p.key);
    return `<div class="choice ${state.sel.pathway===p.key?'selected':''} ${st&&!ok?'disabled':''}" onclick="selectPathway('${p.key}')">
      <div class="ctitle">${p.name}</div><div class="cmeta">${p.type==='temporary'?'Temporary authority':'Permanent licensure'}</div>
      <div class="cnote">${p.note}</div>
      <div class="cfact"><b>Review time:</b> ~${months} mo${fee?` · <b>FDA fee:</b> $${Math.round(fee*1000).toLocaleString()}K`:''}</div></div>`;
  }).join('');
}
function strategyFor(pathway, modality){
  if(!pathway||!modality) return null;
  if(pathway==='eua') return MODALITIES[modality].combo==='single' ? 'modify' : 'reuse';
  return 'new';
}
function selectPathway(k){
  state.sel.pathway=k; state.sel.strategy=strategyFor(k,state.sel.modality);
  if(state.sel.strategy==='reuse') COMP_ORDER.forEach(c=>state.sel.comps[c]='a');
  renderAllP1();
}
function renderComboPanel(){
  const box=g('combo-box'); if(!box) return;
  const m=state.sel.modality?MODALITIES[state.sel.modality]:null;
  if(!m){ box.innerHTML=''; return; }
  const c=COMBO[m.combo];
  box.innerHTML = `<div class="paper"><div class="cmeta">${c.label}${c.cfr?' · '+c.cfr:''}</div>
    <p style="margin:6px 0 4px;"><b>Your product:</b> ${m.name}, a biologic (monoclonal antibody) therapy. A therapeutic biologic is licensed through a <b>BLA</b>; the lead center is CDER.</p>
    <p style="margin:4px 0 0;">${c.body}</p>
    ${c.ai?`<p class="cfact" style="margin-top:8px;"><b>Effect in the simulation:</b> FDA asks more device questions during the BLA review (about +${Math.round(c.ai*100)} points on the chance of an information request; about +${Math.round(c.eua*100)} points under an EUA).</p>`:`<p class="cfact" style="margin-top:8px;"><b>Effect in the simulation:</b> no extra device-related review risk, but patients carry the syringe risk.</p>`}</div>`;
}
function renderDrugGrid(){
  g('drug-grid').innerHTML = Object.values(DRUGPLANS).map(d=>`
    <div class="choice ${state.sel.drug===d.key?'selected':''}" onclick="selectDrug('${d.key}')">
      <div class="ctitle">${d.name}</div><div class="cnote">${d.note}</div>
      <div class="cfact"><b>Cost:</b> ${money(d.cost)} · <b>Time:</b> +${d.months} mo · <b>Chance of a late incompatibility finding:</b> ${Math.round(d.risk*100)}%</div></div>`).join('');
}
function selectDrug(k){ state.sel.drug=k; renderAllP1(); }
function renderStabGrid(){
  const m=state.sel.modality?MODALITIES[state.sel.modality]:null;
  const note = !m ? '' : m.combo==='single'
    ? 'In a prefilled syringe, autoinjector or jet injector the drug <b>sits in the device for its whole shelf life</b>. Silicone oil, elastomers, glass, adsorption to surfaces and container-closure integrity can all change the antibody over time, so stability risk is highest here.'
    : m.combo==='copack'
    ? 'In the kit the drug is stored in the vial and the syringe is used only at the time of injection, so the stability question is the drug in its vial. Opened-vial and drawn-up-dose hold times still matter at home.'
    : 'Only the vial is yours, so the stability question is the drug in its vial. The patient\'s own syringe is used only at injection, and you have no control over how long they hold a drawn-up dose.';
  g('stab-grid').innerHTML = (note?`<div class="paper" style="grid-column:1/-1;">${note}</div>`:'') + Object.values(STABPLANS).map(p=>`
    <div class="choice ${state.sel.stab===p.key?'selected':''}" onclick="selectStab('${p.key}')">
      <div class="ctitle">${p.name}</div><div class="cnote">${p.note}</div>
      <div class="cfact"><b>Cost:</b> ${money(p.cost)} · <b>Time:</b> +${p.months} mo · <b>Shelf life:</b> ${K[p.shelfK]} months · <b>Chance of a late stability finding:</b> ${Math.round(clamp(p.risk*STABMULT[m?m.combo:'copack'],0,0.9)*100)}%</div></div>`).join('');
}
function selectStab(k){ state.sel.stab=k; renderAllP1(); }
function shelfNow(){ const p1=state.p1; if(!p1) return 0; return p1.shelf*((state.review&&state.review.hitStab)?0.5:1); }
function renderMfgGrid(){
  const mod = MODALITIES[state.sel.modality||'autoinjector'];
  g('mfg-grid').innerHTML = Object.values(MFG).map(m=>`
    <div class="choice ${state.sel.mfg===m.key?'selected':''}" onclick="selectMfg('${m.key}')">
      <div class="ctitle">${m.name}</div><div class="cnote">${m.note}</div>
      <div class="cfact"><b>Capex:</b> ${money(K[m.capexK])} · <b>Setup:</b> +${m.monthsAdd} mo · <b>Output:</b> ~${Math.round(K[m.capK]*mod.capScale).toLocaleString()} units/mo · ramp ${K[m.rampK]} mo</div></div>`).join('');
}
function selectMfg(k){ state.sel.mfg=k; renderAllP1(); }

/* Device features with live spec sheet */
function renderComps(){
  const locked = state.sel.strategy==='reuse';
  const mod = state.sel.modality ? MODALITIES[state.sel.modality] : null;
  g('comp-art').innerHTML = mod ? DEVICE_ICONS[mod.icon] : '<div style="padding:40px 10px; text-align:center; color:#7D95A1; font-size:13px;">Select a device family above to see it here.</div>';
  g('comp-lock').classList.toggle('hidden', !locked);
  g('comp-rows').innerHTML = COMP_ORDER.map(c=>{ const nA = mod && mod.locks.includes(c); if(nA) return `<div class="comprow"><div class="complabel">${COMPS[c].label}</div><div class="paper" style="font-size:12.5px; color:var(--text-dim); padding:10px 14px;">Not applicable: a ${mod.name.toLowerCase()} has no ${COMPS[c].label.toLowerCase()} choice to make.</div></div>`; return `
    <div class="comprow"><div class="complabel">${COMPS[c].label}</div><div class="compopts">${COMPS[c].opts.map(o=>`
      <button class="compopt ${state.sel.comps[c]===o.k?'selected':''}" ${locked?'disabled':''} onclick="selectComp('${c}','${o.k}')">
        <b>${o.n}</b><span>${o.d}</span><em>${o.cost>0?'+':''}${o.cost}% unit cost${o.months?` · +${o.months*(state.sel.strategy==='modify'?0.5:1)} mo`:''}</em>
      </button>`).join('')}</div></div>`; }).join('');
  const p1 = computeP1(), cm = p1.cm;
  const bar = (label, v, max, good)=>`<div class="specbar"><div class="sl">${label}</div><div class="sb"><div style="width:${clamp(v/max*100,2,100)}%; background:${good?'var(--accent)':'var(--amber)'};"></div></div></div>`;
  g('comp-spec').innerHTML = `
    <div class="specline"><span>Unit cost</span><b>$${Math.round(p1.unitCost).toLocaleString()}</b></div>
    <div class="specline"><span>Extra development time</span><b>+${(Math.round(cm.months*10)/10)} mo</b></div>
    ${bar('Use-error potential', cm.hf, 1.3, false)}
    ${bar('Software / cyber exposure', cm.sw, 12, false)}
    ${bar('Chip-supply exposure', cm.chip, 6, false)}`;
}
function selectComp(c,k){ const m=state.sel.modality?MODALITIES[state.sel.modality]:null; if(state.sel.strategy==='reuse' || (m&&m.locks.includes(c))) return; state.sel.comps[c]=k; renderAllP1(); }

/* Risk game */
function renderRiskGame(){
  const box = g('risk-box');
  if(!state.sel.modality){ box.innerHTML = '<div class="paper">Select a device family first.</div>'; return; }
  const hz = HAZARDS[state.sel.modality];
  const rg = riskGameScore(state.sel);
  const left = RISK_POINTS - rg.pts;
  let html = `<div class="riskhead"><div><b>${rg.pts}</b> / ${RISK_POINTS} risk-control points used · <b>${rg.decided}</b> / ${hz.length} hazards decided</div>
    <div class="riskmeter"><span>Residual risk index</span><div class="rm"><div style="width:${Math.round(clamp(rg.residual,0,1)*100)}%; background:${rg.residual>0.6?'var(--red)':rg.residual>0.35?'var(--amber)':'var(--green)'};"></div></div><b>${Math.round(rg.residual*100)}</b></div></div>`;
  html += hz.map((h,i)=>{
    const cur = state.sel.risk[i];
    const opts = [['design',h[2]],['protect',h[3]],['info',h[4]],['accept','Accept the risk; document the rationale']];
    return `<div class="hazard"><div class="hname"><span class="sev">Severity ${h[1]}</span>${h[0]}</div>
      <div class="hopts">${opts.map(([lv,txt])=>{
        const L=RISK_LEVELS[lv]; const prev = cur?RISK_LEVELS[cur].pts:0; const can = (L.pts - prev) <= left;
        return `<button class="hopt ${cur===lv?'selected':''}" ${can||cur===lv?'':'disabled'} onclick="setRisk(${i},'${lv}')"><b>${L.n} · ${L.pts} pt${L.pts===1?'':'s'}</b><span>${txt}</span></button>`; }).join('')}</div></div>`;
  }).join('');
  html += `<p class="section-sub" style="margin-top:10px;">ISO 14971 orders risk controls: <b>inherent safety by design</b> first, <b>protective measures</b> second, <b>information for safety</b> last. You cannot afford design-out controls for every hazard. Spend your points where severity is highest.</p>`;
  box.innerHTML = html;
}
function setRisk(i,lv){ const prev=state.sel.risk[i]?RISK_LEVELS[state.sel.risk[i]].pts:0; if(riskGameScore(state.sel).pts - prev + RISK_LEVELS[lv].pts > RISK_POINTS) return; state.sel.risk[i]=lv; renderRiskGame(); renderBudget(); updateChecklist(); updateClock(); }

function onSliderChange(){ renderBudget(); updateChecklist(); updateClock(); }
function renderBudget(){
  const p1 = computeP1();
  g('budget-total').textContent = `${money(p1.capex)} / ${money(K.envelope)}`;
  g('budget-bar').style.width = clamp(p1.capex/K.envelope*100,0,100)+'%';
  g('budget-bar').style.background = p1.capex>K.envelope ? 'var(--red)' : 'var(--accent)';
  g('budget-lines').innerHTML = [
    ['Development & regulatory program', p1.program], ['Drug–device compatibility', p1.drugCost], ['Stability program', p1.stabCost],
    ['Component engineering', p1.compNRE], ['Manufacturing capex', p1.mfgCapex], ['FDA user fee', p1.fee]
  ].map(([l,v])=>`<div class="specline"><span>${l}</span><b>${money(v)}</b></div>`).join('') +
  `<div class="specline"><span>Estimated time to launch</span><b>${Math.round(p1.months*10)/10} months → ${monthLabel(p1.months)}${MODALITIES[p1.modality||'autoinjector'].techRisk?' + unknown':''}</b></div>${MODALITIES[p1.modality||'autoinjector'].techRisk?`<div class="specline"><span>Technology risk</span><b>adds 0 to ${K.techRiskMax} months, unknown until late</b></div>`:''}
   <div class="specline"><span>Unit cost · capacity</span><b>$${Math.round(p1.unitCost).toLocaleString()} · ${Math.round(p1.capPerMonth).toLocaleString()}/mo</b></div>`;
}
function checklistState(){
  const s=state.sel, rg=riskGameScore(s);
  const items = [
    ['Device family', !!s.modality], ['Regulatory pathway', !!s.pathway],
    ['Drug–device compatibility plan', !!s.drug], ['Stability program', !!s.stab],
    ['Manufacturing approach', !!s.mfg], ['All device features', COMP_ORDER.every(c=>!!s.comps[c])],
    ['Every hazard has a decision', s.modality && rg.decided===rg.total]
  ];
  return items;
}
function updateChecklist(){
  const items = checklistState();
  g('checklist-items').innerHTML = items.map(([n,ok])=>`<div class="check-item ${ok?'ok':''}"><div class="mark">${ok?'✓':''}</div>${n}</div>`).join('');
  g('commit1-btn').disabled = !items.every(i=>i[1]);
}
function renderAllP1(){
  normalizeComps();
  figPathways(); figCombo(); figMfg(); figPyramid();
  renderModalityGrid(); renderComboPanel(); renderPathwayGrid(); renderDrugGrid(); renderStabGrid(); renderMfgGrid();
  renderComps(); renderRiskGame(); onSliderChange();
}

function commitPhase1(){
  state.p1 = computeP1();
  state.gauges.investor = state.p1.capex>K.envelope ? 85 : 100;
  inkStamp('p1');
  goPhase(2);
  renderPhase2();
}

/* ============================================================
   CHARTS
   ============================================================ */
function chartTimeline(opt){
  const W=720, H=opt.h||200, L=40, R=10, T=28, B=opt.segs?54:30;
  const xm=46, x=m=>L+(W-L-R)*m/xm, y=v=>T+(H-T-B)*(1-v/125);
  let d = 'M'+x(0)+' '+y(hospIndex(0));
  for(let m=0.5;m<=44;m+=0.5) d += ' L'+x(m).toFixed(1)+' '+y(hospIndex(m)).toFixed(1);
  const area = d+' L'+x(44)+' '+y(0)+' L'+x(0)+' '+y(0)+' Z';
  let s = `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="Timeline of US COVID-19 hospitalization demand index with your launch date">`;
  [0,50,100].forEach(v=>{ s+=`<line x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}" stroke="#E1ECF0"/><text x="${L-6}" y="${y(v)+3}" text-anchor="end" font-size="10" fill="#587584">${v}</text>`; });
  [0,12,24,36].forEach(m=>{ s+=`<text x="${x(m)}" y="${H-B+14}" text-anchor="middle" font-size="10" fill="#587584">${monthLabel(m)}</text><line x1="${x(m)}" x2="${x(m)}" y1="${y(0)}" y2="${y(0)+4}" stroke="#9BB3BE"/>`; });
  if(opt.launch!=null){
    const lm = clamp(opt.launch,0,xm);
    s += `<rect x="${x(0)}" y="${T}" width="${x(lm)-x(0)}" height="${y(0)-T}" fill="#C73E3A" opacity="0.07"/>`;
  }
  s += `<path d="${area}" fill="#0A7C8C" opacity="0.14"/><path d="${d}" fill="none" stroke="#0A7C8C" stroke-width="2"/>`;
  [[10,'142,246'],[18,'104,000+'],[22,'Omicron record']].forEach(([m,t])=>{ s+=`<circle cx="${x(m)}" cy="${y(hospIndex(m))}" r="3" fill="#0A7C8C"/><text x="${x(m)}" y="${y(hospIndex(m))-6}" text-anchor="middle" font-size="9" fill="#14323F">${t}</text>`; });
  if(opt.launch!=null){
    const lm = clamp(opt.launch,0,xm);
    s += `<line x1="${x(lm)}" x2="${x(lm)}" y1="${T}" y2="${y(0)}" stroke="#C98A1B" stroke-width="2" stroke-dasharray="5 3"/><text x="${x(lm)>W-150?x(lm)-5:x(lm)+5}" text-anchor="${x(lm)>W-150?'end':'start'}" y="14" font-size="11" font-weight="700" fill="#8A5B07">Your launch: ${monthLabel(opt.launch)}</text>`;
  }
  if(opt.now!=null){ s += `<line x1="${x(opt.now)}" x2="${x(opt.now)}" y1="${T}" y2="${y(0)}" stroke="#14323F" stroke-width="1.5"/><text x="${x(opt.now)+4}" y="${T+24}" font-size="10" fill="#14323F">now</text>`; }
  if(opt.segs){
    let acc=0; const by=H-B+22;
    opt.segs.forEach(sg=>{
      const w = x(acc+sg.m)-x(acc);
      if(w>0){ s+=`<rect x="${x(acc)}" y="${by}" width="${Math.max(w-1,1)}" height="14" fill="${sg.c}" rx="2"/>`;
        if(w>sg.l.length*5.4+6) s+=`<text x="${x(acc)+w/2}" y="${by+10}" text-anchor="middle" font-size="9" fill="#fff">${sg.l}</text>`; }
      acc += sg.m; });
  }
  s+='</svg>';
  if(opt.segs) s+='<div class="legend"><i style="background:#0A7C8C"></i>Design &amp; V&amp;V <i style="background:#4F8E9B"></i>Device features, drug <i style="background:#2B63B5"></i>FDA <i style="background:#7C8E99"></i>Manufacturing <i style="background:#C98A1B"></i>Delays</div>';
  return s;
}
function chartBars(items, opt){
  const W=720,H=opt.h||190,L=44,R=10,T=14,B=32;
  const max = Math.max(1, ...items.map(i=>Math.max(i.a||0,i.b||0,i.c||0)))*1.12;
  const y=v=>T+(H-T-B)*(1-v/max);
  const bw=(W-L-R)/items.length;
  let s=`<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="${opt.aria}">`;
  [0,0.5,1].forEach(f=>{ const v=max*f/1.12; s+=`<line x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}" stroke="#E1ECF0"/><text x="${L-6}" y="${y(v)+3}" text-anchor="end" font-size="10" fill="#587584">${v>=1000?Math.round(v/1000)+'k':Math.round(v)}</text>`; });
  items.forEach((it,i)=>{
    const cx=L+bw*i+bw/2, w=Math.min(bw*0.3,26);
    if(opt.two){
      s+=`<rect x="${cx-w-1}" y="${y(it.a)}" width="${w}" height="${y(0)-y(it.a)}" fill="#B9CDD6" rx="2"/><rect x="${cx+1}" y="${y(it.b)}" width="${w}" height="${y(0)-y(it.b)}" fill="#0A7C8C" rx="2"/>`;
      if(it.c!=null) s+=`<line x1="${cx-w-3}" x2="${cx+w+3}" y1="${y(it.c)}" y2="${y(it.c)}" stroke="#C98A1B" stroke-width="2.5"/>`;
    } else {
      s+=`<rect x="${cx-w/2}" y="${y(it.a)}" width="${w}" height="${y(0)-y(it.a)}" fill="${it.col||(it.flag?'#C73E3A':'#0A7C8C')}" rx="2"/>`;
      if(it.val) s+=`<text x="${cx}" y="${y(it.a)-4}" text-anchor="middle" font-size="9.5" fill="#14323F" font-weight="700">${it.val}</text>`;
      if(it.note) s+=`<text x="${cx}" y="${y(it.a)-4}" text-anchor="middle" font-size="9" fill="#9E2B2B" font-weight="700">${it.note}</text>`;
    }
    s+=`<text x="${cx}" y="${H-B+14}" text-anchor="middle" font-size="9.5" fill="#587584">${it.l}</text>`;
  });
  s+='</svg>';
  if(opt.two) s+=`<div class="legend"><i style="background:#B9CDD6"></i>Demand <i style="background:#0A7C8C"></i>Units served <i style="background:#C98A1B;height:3px;"></i>Your capacity</div>`;
  return s;
}
function chartRadar(vals){
  const keys=Object.keys(vals), n=keys.length, C=150, Rr=105;
  const pt=(i,r)=>{ const a=-Math.PI/2+i*2*Math.PI/n; return [C+Math.cos(a)*r, C+Math.sin(a)*r]; };
  let s=`<svg viewBox="0 0 300 300" class="chart radar" role="img" aria-label="Radar chart of six scores">`;
  [0.25,0.5,0.75,1].forEach(f=>{ s+=`<polygon points="${keys.map((_,i)=>pt(i,Rr*f).join(',')).join(' ')}" fill="none" stroke="#D3E2E9"/>`; });
  keys.forEach((k,i)=>{ const [x,y]=pt(i,Rr); s+=`<line x1="${C}" y1="${C}" x2="${x}" y2="${y}" stroke="#D3E2E9"/>`; const [lx,ly]=pt(i,Rr+20); s+=`<text x="${lx}" y="${ly+3}" text-anchor="middle" font-size="9.5" fill="#14323F">${k.replace('Patient Safety & Quality','Safety').replace('Regulatory Compliance','Compliance').replace('Speed to Patients','Speed').replace('Supply Reliability','Supply').replace('Trust & Access','Trust')}</text>`; });
  s+=`<polygon points="${keys.map((k,i)=>pt(i,Rr*clamp(vals[k],0,100)/100).join(',')).join(' ')}" fill="#0A7C8C" fill-opacity="0.25" stroke="#0A7C8C" stroke-width="2"/>`;
  keys.forEach((k,i)=>{ const [x,y]=pt(i,Rr*clamp(vals[k],0,100)/100); s+=`<circle cx="${x}" cy="${y}" r="3" fill="#0A7C8C"/>`; });
  return s+'</svg>';
}

/* ============================================================
   PHASE II
   ============================================================ */
function launchMonthNow(){
  const p1=state.p1; if(!p1) return 0;
  return p1.months + state.extra.months;
}
const MSGS_P2 = [
  {id:'fda', from:'CDRH premarket reviewer', role:'FDA', text:()=>{
      return `We've looked at your submission plan. Because this therapy is for home use, please confirm your human-factors validation covers every critical task with untrained patients and caregivers, not just clinicians, consistent with FDA's 2016 human-factors guidance.`; },
    replies:[
      {t:'Confirm full coverage, including every user group', fb:'FDA appreciates the thorough plan. It costs a little time.', fx:{capex:0.4, months:0.3, fda:6}},
      {t:'Limit validation to the primary user group to save time', fb:'FDA notes the narrower scope and says it may ask for more data.', fx:{fda:-4}, flag:'narrowHF'}]},
  {id:'cmo', from:'Chief Medical Officer, regional health system', role:'Customer', text:()=>`Our hospitals are at 120% capacity and we want to send COVID patients home with your therapy. Can you commit 500 treatment kits within four weeks of launch, even if the patient instructions are still in draft?`,
    replies:[
      {t:'Commit only what we can ship compliantly', fb:'The CMO is disappointed but respects the answer.', fx:{clinician:2, patient:-2}},
      {t:'Promise 500 units anyway', fb:'Clinician confidence jumps today. If your first-period output falls short, it will cost you.', fx:{clinician:6}, flag:'overpromise'}]},
  {id:'cfo', from:'CFO', role:'Internal', text:()=>{ const spent=computeP1().capex; return `Capex is at ${Math.round(spent/K.envelope*100)}% of the board envelope (${money(spent)} of ${money(K.envelope)}). Do we ask the board for a $15M bridge or hold the line?`; },
    replies:[
      {t:'Ask the board for a $15M bridge', fb:'Approved, but investors want a tighter plan.', fx:{investor:-8}, flag:'bridge'},
      {t:'Hold the line', fb:'Investors are reassured. Every later overrun now counts fully against the envelope.', fx:{investor:4}}]},
  {id:'sup', from:'Supply chain lead', role:'Internal', text:()=>`Our single-source supplier has quoted 26 weeks for the key electronics/mechanism. A second source is available at +12% unit price and 2 weeks of qualification.`,
    replies:[
      {t:'Qualify the second source ($1.5M, +0.5 mo)', fb:'Supply risk drops. A supplier failure later will hurt less.', fx:{capex:1.5, months:0.5, supply:10}, flag:'secondSource'},
      {t:'Stay single-source and save the money', fb:'Cheaper now. You are exposed to a single point of failure.', fx:{investor:2}}]}
];
const PIVOTS = [
  {id:'feasibility', only:'jet', title:'Fund an early nozzle and drug-delivery feasibility study', capex:3, months:1.5, note:'Tests the nozzle with your drug early and cuts the unknown technology-risk delay by about half.', fx:{fda:3}},
  {id:'presub', title:'Request an FDA Pre-Submission (Q-Sub) meeting', capex:0.3, months:0.7, note:'Early written FDA feedback on your pathway and evidence plan lowers the chance of a review surprise.', fx:{fda:10}},
  {id:'training', title:'Launch clinician and patient IFU training program', capex:2.5, months:0, note:'Structured training lowers use-error in the field (and helps trust).', fx:{clinician:10, patient:8}},
  {id:'aerprep', title:'Stand up adverse-event surveillance early (21 CFR 803)', capex:1.5, months:0, note:'Have reporting running before launch, not after.', fx:{fda:4}},
  {id:'stockpile', title:'Pre-buy long-lead electronics', capex:2, months:0.3, note:'Protects you if chip supply tightens.', fx:{supply:6}}
];

function renderPhase2(){
  const p1=state.p1, mod=MODALITIES[p1.modality];
  g('p2-device').innerHTML = DEVICE_ICONS[mod.icon];
  refreshP2Timeline();
  g('p2-stats').innerHTML = `
    <div class="stat"><div class="slabel">Program + build</div><div class="sfig">${money(p1.capex)}</div></div>
    <div class="stat"><div class="slabel">Unit cost</div><div class="sfig">$${Math.round(p1.unitCost).toLocaleString()}</div></div>
    <div class="stat"><div class="slabel">Capacity at full ramp</div><div class="sfig">${Math.round(p1.capPerMonth).toLocaleString()}/mo</div></div>
    <div class="stat"><div class="slabel">Residual risk index</div><div class="sfig">${Math.round(p1.residual*100)}</div></div>`;
  if(mod.techRisk) g('p2-stats').innerHTML += `<div class="stat" style="grid-column:1/-1"><div class="slabel">Technology risk</div><div class="sfig" style="font-size:15px">Unknown extra delay (0 to ${K.techRiskMax} months). Revealed when the submission resolves.</div></div>`;
  renderInbox(); renderTestPanel(); renderPivots(); renderGauges('p2-gauges'); updateP2Budget(); updateClock();
}
function p2Segs(){
  const p1=state.p1, cm=p1.cm;
  const dev=p1.devMonths, comp=cm.months+(p1.drugCost?DRUGPLANS[state.sel.drug].months:0)+p1.stabMonths;
  return [{l:'Design', m:dev, c:'#0A7C8C'},{l:'Parts', m:comp, c:'#4F8E9B'},{l:'FDA', m:p1.review, c:'#2B63B5'},{l:'Mfg', m:MFG[state.sel.mfg].monthsAdd, c:'#7C8E99'},{l:'Delay', m:state.extra.months, c:'#C98A1B'}];
}
function refreshP2Timeline(){
  g('p2-chart').innerHTML = chartTimeline({launch:launchMonthNow(), segs:p2Segs()});
  const lm = launchMonthNow();
  const missed = (()=>{ let tot=0, miss=0; for(let m=0;m<=44;m++){ const h=hospIndex(m); tot+=h; if(m<lm) miss+=h; } return Math.round(miss/tot*100); })();
  g('p2-chart-note').innerHTML = `At this schedule, your device reaches patients in <b>${monthLabel(lm)}</b> (about ${Math.round(lm*4.35)} weeks from the March 2020 start). About <b>${missed}%</b> of the hospitalization demand through Nov 2023 has already passed by then. Red shading marks the missed window.`;
  updateClock();
}
function renderInbox(){
  g('p2-inbox').innerHTML = MSGS_P2.map(m=>{
    const ans = state.msgsP2[m.id];
    return `<div class="msg ${ans!=null?'answered':''}"><div class="mfrom"><span class="avatar">${m.from[0]}</span><div><b>${m.from}</b><small>${m.role}</small></div></div>
      <p>${m.text()}</p>
      ${ans!=null ? `<div class="reply-done"><b>You:</b> ${m.replies[ans].t}<br><i>${m.replies[ans].fb}</i></div>` :
       `<div class="replies">${m.replies.map((r,i)=>`<button class="btn small" onclick="answerP2Msg('${m.id}',${i})">${r.t}</button>`).join('')}</div>`}</div>`;
  }).join('');
}
function answerP2Msg(id,i){
  const m = MSGS_P2.find(x=>x.id===id), r = m.replies[i];
  state.msgsP2[id]=i; applyFx(r.fx);
  if(r.flag==='overpromise') state.flags.overpromise=true;
  if(r.flag==='bridge') state.flags.bridge=true;
  if(r.flag==='secondSource') state.flags.secondSource=true;
  if(r.flag==='narrowHF') state.flags.narrowHF=true;
  renderInbox(); refreshP2Timeline(); updateP2Budget(); renderGauges('p2-gauges');
}

/* Usability test */
function hfFactor(){ /* error multiplier from investment, strategy, UI, label-only controls */
  const p1=state.p1, hfEff = 1 - Math.exp(-state.sel.hfPct/6);
  const sf = {new:1.2, modify:1.0, reuse:0.8}[p1.strategy];
  const hz = HAZARDS[p1.modality]; let lab=0; hz.forEach((h,i)=>{ if(state.sel.risk[i]==='info'||state.sel.risk[i]==='accept') lab++; });
  let f = (1-0.75*hfEff) * sf * MODALITIES[p1.modality].hfMult * p1.cm.hf * (1+0.6*lab/hz.length);
  if(state.flags.narrowHF) f *= 0.95; /* narrower test finds fewer problems (and misses them) */
  if(state.test.designFixed) f *= 0.3; if(state.test.labelFixed) f *= 0.7;
  return f;
}
function runUsability(){
  const t = state.test, p1=state.p1, n=K.hfN, f=hfFactor();
  t.res = USABILITY_TASKS[p1.modality].map(([name,sev,base])=>{
    const p = clamp(base*f,0.005,0.6); const errs = binom(n,p);
    return {name, sev, errs, status: errs>=2?'fail':errs===1?'watch':'pass'};
  });
  t.run = true; t.rounds++;
  t.resolved = !t.res.some(r=>r.status==='fail');
  renderTestPanel(); updateP2Budget();
}
function fixTest(kind){
  const t=state.test;
  if(kind==='design'){ t.designFixed=true; applyFx({capex:K.hfFixCost, months:K.hfFixMonths, clinician:2}); }
  if(kind==='label'){ t.labelFixed=true; applyFx({capex:0.3, months:0.5}); }
  refreshP2Timeline(); runUsability(); renderGauges('p2-gauges');
}
function acceptTest(){
  const t=state.test; t.acceptedFails = t.res.filter(r=>r.status==='fail').length; t.resolved=true;
  applyFx({fda:-6}); renderTestPanel(); renderGauges('p2-gauges'); updateP2Budget();
}
function renderTestPanel(){
  const t=state.test, box=g('p2-test'), n=K.hfN;
  if(!t.run){
    box.innerHTML = `<div class="paper">${figTest()}<p>Before submission, you run a <b>summative usability test</b>: ${n} representative users per user group complete each critical task with the final device and labeling, as FDA's 2016 human-factors guidance expects. Your human-factors investment (${state.sel.hfPct}% of program), your interface and your risk-control choices decide how many use errors appear.</p>
      <div class="btnrow"><button class="btn primary" onclick="runUsability()">Run the test (n=${n})</button></div></div>`; return;
  }
  const fails=t.res.filter(r=>r.status==='fail').length;
  let html = `<div class="paper"><table class="tbl"><thead><tr><th>Critical task</th><th>Harm severity</th><th>Use errors / ${n}</th><th>Result</th></tr></thead><tbody>`+
    t.res.map(r=>`<tr><td>${r.name}</td><td>${r.sev}</td><td class="mono">${r.errs}</td><td><span class="pill ${r.status}">${r.status==='fail'?'FAIL':r.status==='watch'?'WATCH':'PASS'}</span></td></tr>`).join('')+
    `</tbody></table><p class="section-sub" style="margin-top:8px;">Rule used here: two or more errors on a task is a fail, and one is a watch item that needs root-cause analysis. FDA does not publish a numeric pass rule; this is a teaching simplification.</p>`;
  if(fails && !t.resolved){
    html += `<div class="decision-feedback incorrect">${fails} task${fails>1?'s':''} failed. Under the ISO 14971 hierarchy, a design fix is stronger than a labeling fix. Accepting the residual risk has to be justified.</div>
    <div class="btnrow">
      ${t.designFixed?'':`<button class="btn small" onclick="fixTest('design')">Fix the design and retest (−${money(K.hfFixCost)}, +${K.hfFixMonths} mo)</button>`}
      ${t.labelFixed?'':`<button class="btn small" onclick="fixTest('label')">Revise labeling / training and retest (−$0.3M, +0.5 mo)</button>`}
      <button class="btn small ghost" onclick="acceptTest()">Accept residual risk and document it</button></div>`;
  } else if(fails){
    html += `<div class="decision-feedback incorrect">You accepted the residual risk on ${t.acceptedFails} failed task${t.acceptedFails>1?'s':''}. Expect FDA questions and a higher post-market adverse-event rate.</div>`;
  } else {
    html += `<div class="decision-feedback correct">No failed tasks${t.rounds>1?' after your rework':''}. ${t.res.some(r=>r.status==='watch')?'Document root-cause analysis for the watch items.':''}</div>`;
  }
  box.innerHTML = html+'</div>';
}

/* Pivots */
function renderPivots(){
  g('p2-pivots').innerHTML = PIVOTS.filter(p=>!p.only||p.only===state.p1.modality).map(p=>`
    <label class="pivot ${state.flags[p.id]?'selected':''}"><input type="checkbox" ${state.flags[p.id]?'checked':''} onchange="togglePivot('${p.id}')">
      <div><div class="ptitle">${p.title}</div><div class="pmeta">${money(p.capex)}${p.months?` · +${p.months} mo`:''}</div><div class="pnote">${p.note}</div></div></label>`).join('');
}
function togglePivot(id){
  const p=PIVOTS.find(x=>x.id===id), on=!state.flags[id]; state.flags[id]=on; const s=on?1:-1;
  state.extra.capex += s*p.capex; state.extra.months += s*p.months;
  Object.entries(p.fx).forEach(([k,v])=>gaugeAdd(k,s*v));
  renderPivots(); refreshP2Timeline(); updateP2Budget(); renderGauges('p2-gauges');
}
function currentEnvelope(){ return K.envelope + (state.flags.bridge?15:0); }
function updateP2Budget(){
  const total = state.p1.capex + state.extra.capex, env=currentEnvelope();
  g('p2-budget-total').textContent = `${money(total)} / ${money(env)}`;
  g('p2-budget-bar').style.width = clamp(total/env*100,0,100)+'%';
  g('p2-budget-bar').style.background = total>env?'var(--red)':'var(--accent)';
  const ready = state.test.run && state.test.resolved && Object.keys(state.msgsP2).length===MSGS_P2.length;
  g('commit2-btn').disabled = !ready;
  g('p2-ready').textContent = ready ? '' : 'To continue: answer all four messages and complete the usability test.';
  updateClock();
}
function renderGauges(id){
  const G=state.gauges;
  const rows=[['FDA confidence',G.fda],['Clinician confidence',G.clinician],['Patient access',G.patient],['Investor confidence',G.investor],['Supply readiness',G.supply]];
  g(id).innerHTML = rows.map(([n,v])=>`<div class="gauge"><div class="gname">${n}</div><div class="gbar"><div class="gfill" style="width:${Math.round(v)}%; background:${v>65?'var(--green)':v>35?'var(--amber)':'var(--red)'};"></div></div><div class="gval">${Math.round(v)}</div></div>`).join('');
}

/* Commit phase II: the regulatory review resolves */
function commitPhase2(){
  const p1=state.p1, sel=state.sel, p=sel.pathway;
  const cmb = COMBO[MODALITIES[p1.modality].combo];
  let ai = {eua:0.10, blaStandard:0.30, blaPriority:0.38}[p] + (p==='eua'?cmb.eua:cmb.ai);
  ai += state.test.acceptedFails*0.15 + (sel.dcPct<8?0.2:0) - (state.flags.presub?0.15:0);
  ai = clamp(ai,0.02,0.9);
  const hitAI = rnd()<ai;
  const hitDrug = rnd()<p1.drugRisk;
  const hitStab = rnd()<p1.stabRisk;
  const log = [];
  let techDelay = 0;
  if(MODALITIES[p1.modality].techRisk){
    techDelay = K.techRiskMax*Math.pow(rnd(),1.5)*(state.flags.feasibility?0.5:1);
    techDelay = Math.round(techDelay*2)/2;
    state.extra.months += techDelay; state.extra.capex += techDelay*(K.dev510k/K.devMonthsNew)*0.4;
    if(techDelay>=6) { gaugeAdd('investor',-8); gaugeAdd('fda',-3); }
    log.push(techDelay>=0.5 ? {t:techDelay>=6?'bad':'warn', h:'Technology risk: the needle-free injector takes longer', p:`Nozzle performance with your drug turns out harder to get right than planned (viscosity, wet injections, dose repeatability). The delay was unknown until now: it adds ${techDelay} months (the possible range was 0 to ${state.flags.feasibility?K.techRiskMax/2:K.techRiskMax}).`} : {t:'good', h:'Technology risk: no extra delay', p:`The nozzle performed with your drug and the unknown delay turned out to be zero (the possible range was 0 to ${state.flags.feasibility?K.techRiskMax/2:K.techRiskMax} months).`});
  }
  if(hitAI){ state.extra.months += K.aiMonths; gaugeAdd('fda',-5); log.push({t:'warn', h:'FDA additional-information request', p:`The reviewer stops the clock and asks for more data (estimated chance was ${Math.round(ai*100)}%). Response and re-review add about ${K.aiMonths} months.`}); }
  else log.push({t:'good', h:'FDA review: no information request', p:`The submission went through without a hold (the chance of a request was ${Math.round(ai*100)}%).`});
  if(hitDrug){ state.extra.months += 2.5; state.extra.capex += 2; gaugeAdd('clinician',-3); log.push({t:'bad', h:'Drug–device incompatibility found at validation lots', p:`Late testing finds an interaction between the drug and a device material (the chance was ${Math.round(p1.drugRisk*100)}%). Investigation and rework cost 2.5 months and $2M.`}); }
  else if(p1.drugRisk>0) log.push({t:'good', h:'Drug–device compatibility held up', p:`The risk was ${Math.round(p1.drugRisk*100)}% and it did not materialize.`});
  if(hitStab){ state.extra.months += 3; state.extra.capex += 2; gaugeAdd('clinician',-2); gaugeAdd('supply',-5); log.push({t:'bad', h:'Stability failure in the final container', p:`Real-time samples in the final ${MODALITIES[p1.modality].combo==='single'?'device':'vial'} show aggregation or potency loss earlier than predicted (the chance was ${Math.round(p1.stabRisk*100)}%). You change the container component, repeat the study (3 months, $2M) and the labeled shelf life is cut in half to ${Math.round(p1.shelf/2)} months.`}); }
  else log.push({t:'good', h:'Stability held up', p:`The drug stayed within specification in the final container for the planned ${p1.shelf}-month shelf life (the chance of a late finding was ${Math.round(p1.stabRisk*100)}%).`});
  state.review = {ai, hitAI, hitDrug, hitStab, log, techDelay};
  inkStamp('phase2');
  startPhase3();
}
/* stamps */
let inked = [];
function inkStamp(id){ if(!inked.includes(id)) inked.push(id); renderStamps(); }
function renderStamps(){
  const labels = {p1:'PHASE I COMMITTED', phase2:'SUBMISSION RESOLVED', launch:'LAUNCHED', t0:'DAY 0 · PHE ENDS', t90:'DAY 90 · PHASE 2', t180:'DAY 180 · PHASE 3', final:'OPERATIONS COMPLETE'};
  g('stamptrail').innerHTML = inked.map(id=>`<div class="stamp inked ${['final','phase2','p1'].includes(id)?'blue':''}">${labels[id]||id}</div>`).join('');
}


/* ============================================================
   ILLUSTRATIONS (original diagrams)
   ============================================================ */
function figPathways(){
  const mm0 = state.sel.modality ? MODALITIES[state.sel.modality] : null;
  const items = Object.values(PATHWAYS).filter(p=>!mm0||mm0.paths.includes(p.key)).map(p=>({l:p.name.replace(' (EUA)','').replace('Emergency Use Authorization','EUA').replace('Enforcement Discretion Policy','Enforcement').replace('Traditional 510(k)','Trad. 510(k)').replace('De Novo Classification','De Novo').replace('Premarket Approval (PMA)','PMA'),
    a:K[p.monthsK], val:K[p.monthsK]+' mo', col:p.type==='temporary'?'#C98A1B':'#0A7C8C'}));
  g('pathway-chart').innerHTML = `<h4 class="charth">Review time by pathway (months)</h4>${chartBars(items,{aria:'Review time in months for each regulatory pathway',h:170})}
    <div class="legend"><i style="background:#C98A1B"></i>Temporary authority (ends with the emergency) <i style="background:#0A7C8C"></i>Permanent licensure</div>`;
}
function figCombo(){
  g('drug-diagram').innerHTML = `<svg viewBox="0 0 560 120" class="chart" role="img" aria-label="Diagram: a drug and a device combine into a combination product, reviewed together">
    <g font-family="Segoe UI,Helvetica,Arial,sans-serif" font-size="12" fill="#14323F">
    <rect x="14" y="26" width="140" height="68" rx="12" fill="#E4F0F3" stroke="#9CC3D0"/><circle cx="46" cy="60" r="14" fill="#BFE6EE" stroke="#5E8798"/><path d="M40 60 h12 M46 54 v12" stroke="#0A7C8C" stroke-width="2"/>
    <text x="70" y="56" font-weight="700">Drug</text><text x="70" y="72" font-size="11" fill="#587584">Antibody</text>
    <text x="178" y="66" font-size="26" fill="#0A7C8C" text-anchor="middle">+</text>
    <rect x="202" y="26" width="140" height="68" rx="12" fill="#E4F0F3" stroke="#9CC3D0"/><rect x="216" y="52" width="32" height="14" rx="5" fill="#fff" stroke="#5E8798"/><rect x="248" y="56" width="10" height="6" fill="#F6B35C" stroke="#C98A1B"/>
    <text x="264" y="56" font-weight="700">Device</text><text x="264" y="72" font-size="11" fill="#587584">Vial, syringe…</text>
    <text x="366" y="66" font-size="26" fill="#0A7C8C" text-anchor="middle">=</text>
    <rect x="390" y="18" width="158" height="84" rx="12" fill="#fff" stroke="#0A7C8C" stroke-width="2"/>
    <text x="469" y="46" text-anchor="middle" font-weight="700">Combination product</text>
    <text x="469" y="64" text-anchor="middle" font-size="11" fill="#587584">Reviewed together</text>
    <text x="469" y="82" text-anchor="middle" font-size="11" fill="#587584">21 CFR Part 4</text></g></svg>`;
}
function figMfg(){
  const mod = MODALITIES[state.sel.modality||'autoinjector'];
  const items = [
    {l:'Airon (2020)', a:K.capAiron, col:'#9BB3BE', val:K.capAiron},
    {l:'GM/Ventec', a:K.capGMVentec, col:'#9BB3BE', val:'5.9k'},
    {l:'Ford/GE', a:K.capFordGE, col:'#9BB3BE', val:'15k'}
  ].concat(Object.values(MFG).map(m=>{ const v=Math.round(K[m.capK]*mod.capScale); return {l:m.key==='newline'?'New line':m.key==='retrofit'?'Retrofit':'CMO', a:v, val:v>=1000?(v/1000).toFixed(v>=10000?0:1)+'k':v}; }));
  g('mfg-chart').innerHTML = `<h4 class="charth">Output per month: real 2020 ventilator builds (grey) vs. your options for a ${mod.name.toLowerCase()} (teal)</h4>${chartBars(items,{aria:'Monthly output of real ventilator production versus your manufacturing options',h:190})}`;
}
function figPyramid(){
  g('risk-pyramid').innerHTML = `<svg viewBox="0 0 640 150" class="chart" role="img" aria-label="ISO 14971 risk-control hierarchy: design out, protective measures, information for safety">
    <g font-family="Segoe UI,Helvetica,Arial,sans-serif" fill="#14323F">
    <polygon points="280,8 340,50 220,50" fill="#0A7C8C"/><text x="280" y="42" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">1</text>
    <polygon points="220,54 340,54 400,96 160,96" fill="#4F8E9B"/><text x="280" y="82" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">2</text>
    <polygon points="160,100 400,100 460,142 100,142" fill="#9CC3D0"/><text x="280" y="128" text-anchor="middle" font-size="11" font-weight="700">3</text>
    <text x="360" y="34" font-size="12" font-weight="700">Design it out</text><text x="360" y="48" font-size="11" fill="#587584">Strongest · 3 points</text>
    <text x="420" y="76" font-size="12" font-weight="700">Protective measures</text><text x="420" y="90" font-size="11" fill="#587584">Alarms, guards · 2 points</text>
    <text x="470" y="118" font-size="12" font-weight="700">Information only</text><text x="470" y="132" font-size="11" fill="#587584">Labels, training · 1 point</text></g></svg>`;
}
function figJourney(){
  const st=[['I','Design','Device, pathway, parts, risks'],['II','Build & test','Usability test, FDA review'],['III','Operate','2020–2023 waves, recalls'],['IV','Debrief','Scorecard, benchmarks']];
  g('journey').innerHTML = `<svg viewBox="0 0 700 96" class="chart" role="img" aria-label="The four phases of the simulation">`+st.map((x,i)=>{
    const cx=60+i*170;
    return `<g font-family="Segoe UI,Helvetica,Arial,sans-serif"><circle cx="${cx+16}" cy="30" r="16" fill="#0A7C8C"/><text x="${cx+16}" y="35" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">${x[0]}</text>
      ${i<3?`<line x1="${cx+36}" y1="30" x2="${cx+150}" y2="30" stroke="#9CC3D0" stroke-width="2" stroke-dasharray="4 4"/>`:''}
      <text x="${cx+16}" y="64" text-anchor="middle" font-size="12.5" font-weight="700" fill="#14323F">${x[1]}</text><text x="${cx+16}" y="80" text-anchor="middle" font-size="10" fill="#587584">${x[2]}</text></g>`; }).join('')+`</svg>`;
}
function figTest(){
  return `<svg viewBox="0 0 620 120" class="chart" role="img" aria-label="Usability test: a participant uses the device while an observer takes notes">
    <g font-family="Segoe UI,Helvetica,Arial,sans-serif" font-size="11" fill="#587584">
    <rect x="10" y="84" width="600" height="2" fill="#D3E2E9"/>
    <circle cx="70" cy="38" r="14" fill="#F3D9C8" stroke="#D9AE96"/><rect x="52" y="54" width="36" height="30" rx="10" fill="#4F8E9B"/><text x="70" y="104" text-anchor="middle">Participant (n=15)</text>
    <rect x="150" y="62" width="64" height="8" rx="4" fill="#fff" stroke="#5E8798" transform="rotate(-12 182 66)"/><rect x="210" y="60" width="14" height="8" rx="3" fill="#F6B35C" stroke="#C98A1B" transform="rotate(-12 182 66)"/>
    <text x="186" y="104" text-anchor="middle">Final device + labeling</text>
    <rect x="300" y="46" width="190" height="38" rx="6" fill="#fff" stroke="#9CC3D0"/><text x="395" y="62" text-anchor="middle" font-weight="700" fill="#14323F">Critical task: press and hold</text><text x="395" y="77" text-anchor="middle">use error logged</text>
    <circle cx="560" cy="38" r="14" fill="#F3D9C8" stroke="#D9AE96"/><rect x="542" y="54" width="36" height="30" rx="10" fill="#14323F"/><rect x="524" y="66" width="22" height="16" rx="3" fill="#fff" stroke="#5E8798"/><text x="560" y="104" text-anchor="middle">Observer</text></g></svg>`;
}
