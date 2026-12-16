/* ============================================================
   PHASE III — OPERATIONS ENGINE
   ============================================================ */
function startPhase3(){
  const L = launchMonthNow();
  state.p3 = {i:-1, curM:L, launchM:L, results:[], units:0, ae:0, recalls:[], findings:0,
    flags:{aer803:!!state.flags.aerprep, cr806:false, reg807:false}, sub:null, refused:false, refiled:false, accepted:null, marketExit:false,
    hist:[], capMult:1, aeMult:1, drugPivot:null, chipChoice:null, capa:null, changeCorrect:null, spin:false, firstServed:true,
    demandTotal:0, servedTotal:0, potentialTotal:0, missedDemand:0, extraCost:0, cur:null, transDay:null, wind:null};
  goPhase(3);
  const body = g('p3-body'), p1=state.p1;
  const lm = L;
  const first = EPOCHS.find(e=>e.m>=lm);
  let html = `<div class="checkpoint-hd"><span class="cpday mono">LAUNCH</span><h3>${monthLabel(lm)} — first units reach patients</h3></div>`;
  html += `<div class="paper chartbox">${chartTimeline({launch:lm, now:lm, segs:p2Segs()})}</div>`;
  html += state.review.log.map(l=>`<div class="event ${l.t}"><div class="etag">Regulatory review</div><p><b>${l.h}.</b> ${l.p}</p></div>`).join('');
  if(!first) html += `<div class="event bad"><div class="etag">Timeline</div><p>Your device launches after the last period this simulation models (Nov 2023). It never served the pandemic demand.</p></div>`;
  html += `<div class="btnrow"><button class="btn primary" onclick="inkStamp('launch'); nextEpoch()">Begin operations →</button></div>`;
  body.innerHTML = html;
  g('p3-lede').textContent = `Your device reaches the field in ${monthLabel(lm)}. The next screens step through real calendar moments from the pandemic, with US hospitalization data driving demand.`;
}

function epochActive(e){
  const t = state.p1.pathwayType;
  if(e.transition===90 || e.transition===180) return t==='temporary';
  return true;
}
function nextEpoch(){
  const P3=state.p3;
  let i = P3.i+1;
  while(i<EPOCHS.length && !epochActive(EPOCHS[i])) i++;
  if(i>=EPOCHS.length){ finishSim(); return; }
  /* collect missed epochs */
  const missed=[];
  while(i<EPOCHS.length && EPOCHS[i].m < P3.launchM - 0.001){
    const e=EPOCHS[i]; const dem = demandFor(e);
    missed.push({e, dem}); P3.demandTotal += dem; P3.potentialTotal += potentialFor(e); P3.missedDemand += dem; P3.i=i;
    i++; while(i<EPOCHS.length && !epochActive(EPOCHS[i])) i++;
  }
  if(missed.length){
    gaugeAdd('patient', -4*missed.length); gaugeAdd('clinician', -2*missed.length); gaugeAdd('supply', -3*missed.length);
    const body=g('p3-body');
    let html = `<div class="checkpoint-hd"><span class="cpday mono" style="background:var(--red);">MISSED</span><h3>You were not in the market yet</h3></div>
      <div class="paper">${chartBars(missed.map(m=>({l:m.e.date, a:Math.round(m.dem)})), {aria:'Unmet demand in periods before launch', h:170})}
      <p style="margin-top:6px;">${missed.map(m=>`<b>${m.e.date}</b> (${m.e.label}): ~${Math.round(m.dem).toLocaleString()} units of demand went unserved.`).join('<br>')}</p>
      <p class="section-sub" style="margin-top:8px;">Hospitals and patients used other options. Clinician confidence and patient access fell with each missed period.</p></div>`;
    P3.i = missed[missed.length-1].e ? EPOCHS.indexOf(missed[missed.length-1].e) : P3.i;
    html += `<div class="btnrow"><button class="btn primary" onclick="nextEpoch()">Continue →</button></div>`;
    body.innerHTML = html; renderGauges && null; updateClock(); return;
  }
  renderEpoch(i);
}
function demandFor(e){
  const mod=MODALITIES[state.p1.modality]; const idx=hospIndex(e.m);
  return potentialFor(e)*mod.uptake;
}
function potentialFor(e){
  const mod=MODALITIES[state.p1.modality]; const idx=hospIndex(e.m);
  let dF=1;
  if(e.m>=32){ const pv=state.p3.drugPivot; dF = pv==='easy'?1.0 : pv==='hard'?(e.m>=36?0.9:0.7) : pv==='stop'?0 : pv==='none'?0.5 : pv==='double'?1.5 : 1; }
  return K[mod.peak]*idx/100*3*dF;
}

/* Epoch messages */
const EPOCH_MSGS = {
  e1:{from:'State emergency operations center', role:'Government', text:'Three clinics in our hardest-hit counties are asking for your therapy kits so patients can recover at home. Should we direct your first shipments to them, or leave it first-come, first-served?',
    replies:[{t:'Prioritize the hot-spot hospitals', fb:'Hospitals in hot spots get supply first; others wait.', fx:{patient:6, clinician:2}},{t:'First-come, first-served', fb:'Simple and defensible; no one is favored.', fx:{clinician:1}}]},
  e2:{from:'Home-health nurse coordinator', role:'Customer', text:'Patients keep calling our nurses to ask how to give the dose correctly. Can you improve the instructions and training?',
    replies:[{t:'Release a revised IFU and training video under change control ($0.5M)', fb:'The update is assessed and documented before release.', fx:{capex:0.5, clinician:4, fda:2}},{t:'Point them to the current IFU', fb:'The nurse coordinator is not satisfied.', fx:{clinician:-4}}]},
  e3:{from:'Lead investor', role:'Investor', text:'Delta demand is up and the chip headlines are worrying. Where do we stand?',
    replies:[{t:'Give a candid risk update', fb:'The investor appreciates the honesty.', fx:{investor:2}},{t:'Say everything is on track', fb:'Investor confidence rises now. If supply falls short this period, it will unwind.', fx:{investor:6}, flag:'spin'}]},
  e4:{from:'Global-health nonprofit', role:'Partner', text:'We would like to buy 2,000 units at cost for clinics in low-income countries.',
    replies:[{t:'Sell at cost', fb:'Good for access and reputation; you give up margin.', fx:{patient:6, investor:-3}},{t:'Decline for now', fb:'You keep your supply for current customers.', fx:{investor:2}}]},
  e5:{from:'FDA investigator', role:'FDA', text:'We will inspect next month. Please send your complaint-handling procedure and CAPA records in advance.',
    replies:[{t:'Send everything promptly', fb:'FDA notes your transparency.', fx:{fda:4}},{t:'Ask for an extension', fb:'FDA grants it but notes the delay.', fx:{fda:-4}}]},
  e6:{from:'Board of directors', role:'Internal', text:'The public health emergency ends today. What is the plan?',
    replies:[{t:'Plan for full compliance and permanent status', fb:'The board backs the plan and the cost.', fx:{investor:-2, fda:3}},{t:'Keep selling as long as the rules allow', fb:'The board likes the near-term revenue and notes the risk.', fx:{investor:3}}]}
};

/* Decisions */
function chipExposure(){ const p1=state.p1; return p1.cm.chip + ((p1.strategy==='reuse' && false)?2:0); }
function surgeDecision(title, body){
  return {id:'surge', title, body, opts:[
    {n:'Overtime and a second shift', d:'+40% output this period for $1.2M; rushed workmanship raises adverse-event risk by 25%.', res:()=>({fb:'Output surges. Quality escapes are more likely.', fx:{capex:1.2}, cap:1.4, ae:1.25, ok:null})},
    {n:'Pay a contract manufacturer for surge capacity', d:'+25% output this period for $2.5M with no quality penalty.', res:()=>({fb:'Output rises with qualified partners.', fx:{capex:2.5}, cap:1.25, ok:null})},
    {n:'Hold steady', d:'Keep the line at its normal rate.', res:()=>({fb:'No change in output.', fx:{}, ok:null})}]};
}
function decisionsFor(e){
  const P3=state.p3, p1=state.p1, mod=MODALITIES[p1.modality], temp=p1.pathwayType==='temporary', out=[];
  if(e.id==='e1') out.push(randomEvent('e1'));
  if(e.id==='e2'){ out.push(surgeDecision('Winter peak: surge production?', `Demand is at its highest. Your output is about ${Math.round(p1.capPerMonth).toLocaleString()} units/month at full ramp.`)); const ev=maybeEvent(); if(ev) out.push(ev); }
  if(e.id==='e3'){
    const ex=chipExposure();
    if(ex>0) out.push({id:'chip', title:`Semiconductor shortage (your chip exposure: ${ex} / 6)`, body:'The supplier of a key microcontroller says delivery is delayed six months. Your options differ in cost, speed, and regulatory risk. For a licensed biologic, FDA expects changes that could affect safety or effectiveness to be reported to your application as a supplement (21 CFR 601.12); the device part follows the same change-assessment logic.', opts:[
      {n:'Pay the spot-market premium', d:state.flags.stockpile?'Your pre-bought stock covers most of it: $0.5M.':'$2.0M, no regulatory change, no capacity loss.', res:()=>({fb:state.flags.stockpile?'Your pre-buy pays off.':'Expensive but clean.', fx:{capex:state.flags.stockpile?0.5:2.0}, ok:null})},
      {n:'Qualify a pin-compatible alternate part; verify equivalence and document the change assessment', d:'$0.8M; output −25% this period while parts are qualified.', res:()=>{ P3.changeCorrect=true; return {fb:'Correct. A like-for-like part with verified equivalent function and no firmware behavior change is a documented change assessment, not a major supplement. The assessment record is what an inspector will ask for.', fx:{capex:0.8, fda:5}, cap:0.75, ok:true}; }},
      {n:'Port the firmware to a different microcontroller and ship without any submission', d:'No capacity loss, no new filing.', res:()=>{ P3.changeCorrect=false; P3.findings++; return {fb:'Risky. A firmware port to a new architecture can significantly affect safety, so FDA\'s change principles point to a documented regulatory assessment and probably a supplement to your application. Shipping without one is a compliance finding.', fx:{fda:-12}, ok:false}; }},
      {n:'Ration the remaining chips to the highest-need clinics', d:'Output −40% this period; no cost.', res:()=>({fb:'You protect the sickest patients at the cost of volume.', fx:{patient:-3, clinician:3}, cap:0.6, ok:null})}]});
  }
  if(e.id==='e4'){
    out.push(surgeDecision('Omicron: a new record, surge again?', 'US hospitalizations hit a new record and clinics want more treatment kits.'));
    out.push({id:'mab', title:'A variant-driven dose update (hypothetical)', body:`Omicron is escaping several antibody therapies, and regulators are asking sponsors whether dose strength should change. Your therapy still works, but a new dose strength and presentation would now be expected. ${state.p1.cm.flex?'Because your configuration can handle more than one dose, you can adapt cheaply.':'Because your presentation is fixed to one dose, adapting is slow and costly.'}`, opts:[
        {n:'Qualify the new dose strength', d:state.p1.cm.flex?'$1.0M, output −20% this period; demand continues in full.':'$8.0M and a new compatibility and regulatory effort; output −50% this period and demand is only partly recovered until mid-2022.', res:()=>{ if(state.p1.cm.flex){ P3.drugPivot='easy'; return {fb:'Your flexible configuration pays off.', fx:{capex:1.0}, cap:0.8, ok:true}; } P3.drugPivot='hard'; return {fb:'A fixed configuration makes this slow and expensive.', fx:{capex:8.0}, cap:0.5, ok:null}; }},
        {n:'Give two injections of the current dose to reach the new dose level', d:'$0.3M for labeling and patient instructions; no new qualification. Every patient now needs two doses, so units needed rise about 50% even though 25% fewer patients accept two injections. More injections mean more chances for use errors and needle sticks (adverse events +20%), and FDA expects the dosing change to be supported by data.', res:()=>{ P3.drugPivot='double'; P3.aeMult*=1.2; return {fb:'It is fast and cheap, but patients must do the injection twice and your supply has to stretch further.', fx:{capex:0.3, fda:-3, patient:-3}, ok:null}; }},
        {n:'Keep the current dose and ask clinicians to adapt', d:'No cost now; prescribers shift to alternatives and demand halves.', res:()=>{ P3.drugPivot='none'; return {fb:'Prescribers move away from a dose that no longer fits.', fx:{investor:-6}, ok:false}; }},
        {n:'Wind the line down early', d:'Saves $1.0M in run costs; demand goes to zero.', res:()=>{ P3.drugPivot='stop'; return {fb:'You stop the bleeding but end the program early.', fx:{capex:-1.0, patient:-6, investor:-4}, ok:null}; }}]});
    const ev=maybeEvent(); if(ev) out.push(ev);
  }
  if(e.id==='e5'){
    out.push({id:'capa', title:'A pattern in your complaint files', body:`Fourteen complaints describe the same use error. Three involved potential harm to the patient. Your complaint-handling system flags a trend. You are required to evaluate it, and to report a correction under 21 CFR 806 when it presents a risk to health.`, opts:[
      {n:'Open a CAPA, find the root cause, and file a 21 CFR 806 correction report', d:'$1.5M; adverse events fall by 40% afterwards.', res:()=>{ P3.capa='capa'; P3.aeMult*=0.6; return {fb:'Correct. A trend with potential for harm calls for a documented investigation and a correction report. It costs money and earns FDA trust.', fx:{capex:1.5, fda:8, clinician:3}, ok:true}; }},
      {n:'Send a customer letter with updated instructions only', d:'$0.3M; adverse events fall by 15%.', res:()=>{ P3.capa='letter'; P3.aeMult*=0.85; return {fb:'Partial. Information-only fixes sit at the bottom of the control hierarchy, and a correction that reduces a risk to health is itself reportable.', fx:{capex:0.3, fda:-3}, ok:false}; }},
      {n:'Monitor for another quarter', d:'No cost; adverse events rise 20%.', res:()=>{ P3.capa='wait'; P3.aeMult*=1.2; P3.findings++; return {fb:'Waiting on a known risk trend is an inspection finding.', fx:{fda:-10}, ok:false}; }}]});
  }
  if(e.id==='e6' && !temp){
    out.push({id:'wind', title:'The emergency is over. What happens to the program?', body:'Your device is permanently cleared, so there is no FDA deadline. Demand has fallen to a small fraction of its peak.', opts:[
      {n:'Wind down production; keep post-market obligations', d:'Saves cost; supply and access taper.', res:()=>({fb:'A clean end to the program.', fx:{investor:3, fda:3}, ok:null})},
      {n:'Keep the full line running for long-tail demand', d:'$2M over the year with low utilization.', res:()=>({fb:'Access continues; the line is under-used.', fx:{capex:2, patient:4}, ok:null})},
      {n:'Donate remaining inventory to global-health programs', d:'Builds trust; no revenue.', res:()=>({fb:'Remaining units do good in the field.', fx:{patient:6, clinician:3}, ok:null})}]});
  }
  if(e.id==='e6' && temp){
    if(!P3.flags.aer803) out.push({id:'aer', title:'Day 0 · Adverse-event reporting readiness (21 CFR 803)', body:'FDA\'s transition plan asks you to follow Part 803 from Day 0, and to submit any stored reports.', opts:[
      {n:'Stand up compliant reporting now', d:'$1.5M, no schedule impact.', res:()=>{ P3.flags.aer803=true; return {fb:'You are ahead of the transition timeline.', fx:{capex:1.5, fda:3}, ok:true}; }},
      {n:'Defer it', d:'Saves money; FDA confidence drops.', res:()=>({fb:'A gap you may pay for later.', fx:{fda:-8}, ok:false})}]});
    out.push(submitDecision('Day 0'));
  }
  if(e.id==='e7'){
    out.push({id:'reg', title:'Day 90 · Corrections & removals and registration/listing (21 CFR 806, 807 B–D)', body:'Before Phase 2 begins, FDA expects Part 806 corrections-and-removals reporting. If you plan to keep distributing, you also need current establishment registration and device listing.', opts:[
      {n:'Put 806/807 compliance in place', d:'$2.0M.', res:()=>{ P3.flags.cr806=true; P3.flags.reg807=true; return {fb:'Compliant for Phase 2.', fx:{capex:2, fda:3}, ok:true}; }},
      {n:'Defer it and focus capex elsewhere', d:'Saves $2M; FDA confidence drops.', res:()=>({fb:'A gap you may pay for later.', fx:{fda:-8}, ok:false})}]});
    if(!P3.sub) out.push(submitDecision('Day 90'));
    else if(P3.refused && !P3.refiled) out.push({id:'refile', title:'Your submission was refused to accept', body:'FDA\'s acceptance review found it was not administratively complete. You have time to fix it and resubmit before Day 180.', opts:[
      {n:'Fix the package and resubmit', d:'$1.0M; accepted this time.', res:()=>{ P3.refiled=true; return {fb:'The resubmission is accepted well before Day 180.', fx:{capex:1}, ok:true}; }},
      {n:'Leave it', d:'Saves money.', res:()=>({fb:'Without an accepted BLA by Day 180, your emergency authority ends.', fx:{}, ok:false})}]});
  }
  return out.filter(Boolean);
}
function submitDecision(when){
  const P3=state.p3, mod = state.p1.strategy;
  const opts=[];
  const mk=(k,n,cost,fee,d)=>({n, d:`${money(cost+fee)} (including FDA fee). ${d}`, res:()=>{
      const sel=state.sel; const refuse = clamp(0.10 + (sel.dcPct<8?0.25:0) + (state.test.acceptedFails>0?0.15:0) - (state.flags.presub?0.05:0), 0.02,0.8);
      P3.sub={k, at:when}; P3.refused = rnd()<refuse;
      return {fb: P3.refused ? 'Filed. (You will not hear about acceptance until the next checkpoint.)' : 'Filed. (Acceptance news comes at the next checkpoint.)', fx:{capex:cost+fee}, ok:null, refuseProb:refuse}; }});
  opts.push(mk('blaPriority','File a BLA and request priority review',6,K.feeBLA,'Shortest permanent route (6-month goal after the 60-day filing period), if FDA grants priority designation.'));
  opts.push(mk('blaStandard','File a BLA with standard review',4,K.feeBLA,'Standard 10-month goal after the 60-day filing period.'));
  opts.push({n:'Do not file yet', d:when==='Day 0'?'Saves cost now; you can still file at Day 90, but with less time to recover from a refusal.':'There is no time left for a review — your authority ends at Day 180.', res:()=>({fb: when==='Day 0'?'You will revisit this at Day 90.':'No submission means no continued distribution after Day 180.', fx:{}, ok: when==='Day 0'?null:false})});
  return {id:'submit', title:`${when} · File your BLA?`, body:`Stylized transition rule: if your BLA is <b>submitted and accepted for filing</b> (FDA decides within 60 days whether it is complete enough to review) before Phase 3 (Day 180, ${K.day180}), distribution under your emergency authority continues while FDA reviews. Acceptance depends on a complete package. For a combination product that includes the device data, so your design-controls investment and test results matter.`, opts};
}

/* Random events */
const EVENT_POOL = [
  {id:'supplierfail', ok:()=>true, make:()=> state.flags.secondSource ? null : {id:'ev', title:'Event: your single-source supplier misses a shipment', body:'A fire at the supplier cuts deliveries for six weeks.', opts:[
    {n:'Expedite with air freight and a premium', d:'$1.0M; output unaffected.', res:()=>({fb:'You absorb the cost.', fx:{capex:1}, ok:null})},
    {n:'Accept the gap', d:'Output −40% this period.', res:()=>({fb:'Production falls.', fx:{}, cap:0.6, ok:false})}]}},
  {id:'usecluster', ok:()=>true, make:()=>({id:'ev', title:'Event: patients report an early use-error cluster', body:'Several patients report making the same mistake when giving the dose at home.', opts:[
    {n:'Send a patient bulletin and run nurse-led training', d:'$0.4M; adverse events −10%.', res:()=>{ state.p3.aeMult*=0.9; return {fb:'The cluster fades.', fx:{capex:0.4, clinician:3}, ok:true}; }},
    {n:'Wait for more data', d:'No cost.', res:()=>({fb:'The pattern continues.', fx:{clinician:-3}, ae:1.15, ok:false})}]})},
  {id:'cmopoach', ok:()=>state.sel.mfg==='cmo', make:()=>({id:'ev', title:'Event: your manufacturing partner prioritizes another customer', body:'Your partner reallocates line time during the surge.', opts:[
    {n:'Pay a priority fee', d:'$2.0M; output unaffected.', res:()=>({fb:'You keep your slots.', fx:{capex:2}, ok:null})},
    {n:'Accept reduced output', d:'Output −30% this period.', res:()=>({fb:'Output falls.', fx:{}, cap:0.7, ok:false})},
    {n:'Escalate to executives', d:'50% chance output is restored for free; otherwise −50%.', res:()=> rnd()<0.5 ? {fb:'Escalation works.', fx:{}, ok:true} : {fb:'Escalation fails.', fx:{}, cap:0.5, ok:false}}]})},
  {id:'cyber', ok:()=>state.p1.cm.sw>=3, make:()=>({id:'ev', title:'Event: a researcher reports a vulnerability in your device software', body:'A security researcher discloses a flaw in the electronic guidance or motor-control software. FDA expects manufacturers to manage cybersecurity throughout the product life cycle.', opts:[
    {n:'Coordinate disclosure and issue a patch', d:'$1.2M.', res:()=>({fb:'Handled responsibly.', fx:{capex:1.2, fda:4}, ok:true})},
    {n:'Delay the response', d:'No cost; FDA confidence falls and a recall is more likely.', res:()=>{ state.p3.cyberDelay=true; return {fb:'Delay raises recall risk.', fx:{fda:-8}, ok:false}; }}]})},
  {id:'expiry', ok:()=>shelfNow()<=12, make:()=>({id:'ev', title:'Event: early lots reach their expiry date', body:`Your labeled shelf life is only ${Math.round(shelfNow())} months, and demand has swung with the waves, so stock built for a surge is aging out.`, opts:[
    {n:'Run an extension study and relabel', d:'$0.8M; a longer shelf life keeps the stock usable.', res:()=>({fb:'The new data support a longer shelf life.', fx:{capex:0.8, fda:2}, ok:true})},
    {n:'Discard the expired lots', d:'$0.5M disposal; output −20% this period.', res:()=>({fb:'You write off the stock.', fx:{capex:0.5}, cap:0.8, ok:false})}]})},
  {id:'excursion', ok:()=>state.sel.stab!=='full', make:()=>({id:'ev', title:'Event: doses left out of the refrigerator at home', body:'Patients report leaving the device on a counter or in a hot car. Your stability program did not test how long the drug tolerates room temperature in the final container.', opts:[
    {n:'Run a rapid in-use temperature study and update the label', d:'$0.6M; clear guidance for patients.', res:()=>({fb:'The label now says how long a dose can sit out.', fx:{capex:0.6, fda:2, patient:2}, ok:true})},
    {n:'Tell patients to discard any warm dose', d:'No cost; some doses wasted, output −10% this period.', res:()=>({fb:'Safe but wasteful.', fx:{}, cap:0.9, ok:false})},
    {n:'Do nothing', d:'No cost; potency and adverse-event risk rise.', res:()=>({fb:'Some degraded doses are used.', fx:{clinician:-3}, ae:1.1, ok:false})}]})},
  {id:'donate', ok:()=>true, make:()=>({id:'ev', title:'Event: a hot-spot clinic asks for a donation of 200 units', body:'The clinic is out of options and asking manufacturers for help.', opts:[
    {n:'Donate 200 units', d:'Costs units this period; trust rises.', res:()=>({fb:'The clinic is grateful.', fx:{patient:5, clinician:4}, don:200, ok:null})},
    {n:'Decline', d:'Keep supply for existing orders.', res:()=>({fb:'No change.', fx:{}, ok:null})}]})}
];
function randomEvent(){
  const pool = EVENT_POOL.filter(x=>x.ok() && !(state.p3.seenEv||[]).includes(x.id));
  state.p3.seenEv = state.p3.seenEv||[];
  for(let tries=0; tries<6 && pool.length; tries++){
    const ev = pool[Math.floor(rnd()*pool.length)]; state.p3.seenEv.push(ev.id);
    const m = ev.make(); if(m) return m;
  }
  return null;
}
function maybeEvent(){ return rnd()<0.6 ? randomEvent() : null; }

/* Epoch rendering */
function renderEpoch(i){
  const P3=state.p3, e=EPOCHS[i];
  P3.i=i; P3.curM=e.m; P3.transDay = e.transition!=null ? e.transition : null;
  const msg = EPOCH_MSGS[e.id];
  const decs = decisionsFor(e);
  P3.cur = {i, msg:msg||null, msgAns:null, decs, ans:decs.map(()=>null), capNow:1, aeNow:1, don:0, ran:false};
  if(e.transition!=null) inkStamp({0:'t0',90:'t90',180:'t180'}[e.transition]);
  g('p3-headline').textContent = `${e.date} — ${e.label}`;
  drawEpoch(); updateClock();
}
function drawEpoch(){
  const P3=state.p3, c=P3.cur, e=EPOCHS[c.i], body=g('p3-body');
  let html = `<div class="checkpoint-hd"><span class="cpday mono">${e.transition!=null?'DAY '+e.transition:e.date.toUpperCase()}</span><h3>${e.label}</h3></div>`;
  html += `<div class="paper chartbox">${chartTimeline({launch:P3.launchM, now:e.m, h:170})}</div>`;
  html += `<div class="event"><div class="etag">What was happening</div><p>${e.ctx}</p><div class="ecite">${e.cite}</div></div>`;
  const mod = MODALITIES[state.p1.modality];
  html += `<div class="stat-strip"><div class="stat"><div class="slabel">Demand this period</div><div class="sfig">${Math.round(demandFor(e)).toLocaleString()}</div></div>
    <div class="stat"><div class="slabel">Your capacity</div><div class="sfig">${Math.round(capNowValue(e)).toLocaleString()}</div></div>
    <div class="stat"><div class="slabel">Units served so far</div><div class="sfig">${Math.round(P3.units).toLocaleString()}</div></div>
    <div class="stat"><div class="slabel">Adverse events so far</div><div class="sfig">${P3.ae}</div></div></div>`;
  if(c.msg){
    const m=c.msg;
    html += `<div class="section-title" style="margin-top:22px;"><span class="num">✉</span>Message</div><div class="msg ${c.msgAns!=null?'answered':''}"><div class="mfrom"><span class="avatar">${m.from[0]}</span><div><b>${m.from}</b><small>${m.role}</small></div></div><p>${m.text}</p>` +
      (c.msgAns!=null ? `<div class="reply-done"><b>You:</b> ${m.replies[c.msgAns].t}<br><i>${m.replies[c.msgAns].fb}</i></div>` :
       `<div class="replies">${m.replies.map((r,j)=>`<button class="btn small" onclick="answerEpochMsg(${j})">${r.t}</button>`).join('')}</div>`) + `</div>`;
  }
  c.decs.forEach((d,di)=>{
    const a=c.ans[di];
    html += `<div class="section-title" style="margin-top:22px;"><span class="num">${di+1}</span>${d.title}</div><div class="paper"><p>${d.body}</p></div>`;
    html += d.opts.map((o,oi)=>`<div class="decision-option ${a!=null&&a.oi===oi?'selected':''}" style="${a!=null?'pointer-events:none;':''}" onclick="answerEpochDec(${di},${oi})"><div class="dtitle">${o.n}</div><div class="dnote">${o.d}</div></div>`).join('');
    if(a!=null) html += `<div class="decision-feedback ${a.r.ok===true?'correct':a.r.ok===false?'incorrect':''}" style="${a.r.ok==null?'background:var(--paper-dim);border:1px solid var(--navy-line);':''}">${a.r.fb}</div>`;
  });
  const ready = (!c.msg || c.msgAns!=null) && c.ans.every(a=>a!=null);
  html += `<div class="btnrow"><button class="btn primary" ${ready?'':'disabled'} onclick="runEpoch()">Run this period →</button>${ready?'':'<span class="section-sub" style="margin:0;">Answer everything above to continue.</span>'}</div>`;
  body.innerHTML = html;
}
function capNowValue(e){
  const p1=state.p1, P3=state.p3; if(P3.marketExit && e.transition===180) return 0;
  const ramp = clamp(0.1+0.9*(e.m-P3.launchM)/p1.ramp,0.1,1);
  return p1.capPerMonth*ramp*3*P3.capMult*(P3.cur?P3.cur.capNow:1);
}
function answerEpochMsg(j){
  const P3=state.p3, c=P3.cur, r=c.msg.replies[j]; c.msgAns=j; P3.hist.push({epoch:EPOCHS[c.i].label, title:'Reply to '+c.msg.from, choice:r.t, fb:r.fb}); applyFx(r.fx); if(r.flag==='spin') P3.spin=true; drawEpoch(); updateClock();
}
function answerEpochDec(di,oi){
  const P3=state.p3, c=P3.cur, o=c.decs[di].opts[oi]; const r=o.res();
  c.ans[di]={oi, r}; P3.hist.push({epoch:EPOCHS[c.i].label, title:c.decs[di].title, choice:o.n, fb:r.fb});
  applyFx(r.fx); if(r.cap) c.capNow*=r.cap; if(r.ae) c.aeNow*=r.ae; if(r.don) c.don+=r.don;
  drawEpoch(); updateClock();
}
function runEpoch(){
  const P3=state.p3, p1=state.p1, c=P3.cur, e=EPOCHS[c.i], mod=MODALITIES[p1.modality], cm=p1.cm;
  /* transition outcomes */
  if(e.transition===180){
    const accepted = !!(P3.sub && (!P3.refused || P3.refiled));
    P3.accepted = accepted;
    if(!accepted){ P3.marketExit=true; gaugeAdd('patient',-25); gaugeAdd('investor',-30); gaugeAdd('supply',-20); }
    else gaugeAdd('fda',10);
  }
  const demand = demandFor(e); P3.demandTotal += demand; P3.potentialTotal += potentialFor(e);
  const cap = capNowValue(e);
  const served = Math.max(0, Math.min(demand, cap) - c.don);
  const fill = demand>0 ? Math.min(1, served/demand) : 1;
  const lam = K.aeBase * (0.6+0.4*mod.hfMult) * p1.residual * (1+0.25*state.test.acceptedFails) * cm.ae * P3.aeMult * c.aeNow * (state.flags.training?0.85:1) * served/1000;
  const ae = poisson(lam);
  let notes=[];
  let recall=null;
  if(served>0){
    let pR = K.pRecallBase*(0.5+p1.residual*2)*(1+0.3*state.test.acceptedFails)*(P3.cyberDelay?1.5:1);
    if(rnd()<pR){
      recall = rnd()<K.pClassI ? 'I':'II';
      P3.recalls.push({epoch:e.label, cls:recall});
      if(recall==='I'){ state.extra.capex += K.recallCostI; gaugeAdd('fda',-12); gaugeAdd('clinician',-10); gaugeAdd('investor',-8); }
      else { state.extra.capex += K.recallCostII; gaugeAdd('fda',-4); gaugeAdd('clinician',-3); }
      notes.push({t:'bad', h:`Class ${recall} recall`, p:`The recall costs ${money(recall==='I'?K.recallCostI:K.recallCostII)}. Your chance this period was ${Math.round(pR*100)}%, driven by your residual-risk index (${Math.round(p1.residual*100)})${state.test.acceptedFails?' and the failed usability tasks you accepted':''}.`});
    }
  }
  if(served>0 && ['e2','e4','e5','e6'].includes(e.id)){
    const pI = state.sel.dcPct<8?0.5 : state.sel.dcPct<12?0.15:0.05;
    if(rnd()<pI){ P3.findings++; gaugeAdd('fda',-6); notes.push({t:'warn', h:'FDA inspection finding', p:`Documentation gaps in your design history file — a consequence of design-controls spending at ${state.sel.dcPct}% of program (benchmark: ${K.dcTypical}%).`}); }
  }
  if(P3.firstServed && served>0){
    P3.firstServed=false;
    if(state.flags.overpromise && fill<0.8){ gaugeAdd('clinician',-12); gaugeAdd('patient',-5); notes.push({t:'warn', h:'Overpromised', p:'You told the hospital 500 units in four weeks and fell short. Clinician confidence takes the hit.'}); }
  }
  if(P3.spin && fill<0.7){ gaugeAdd('investor',-15); P3.spin=false; notes.push({t:'warn', h:'Investor update unwound', p:'You said everything was on track and supply fell short.'}); }
  if(demand>0){
    if(fill<0.5){ gaugeAdd('patient',-10); gaugeAdd('clinician',-3); }
    else if(fill>=0.9){ gaugeAdd('patient',4); gaugeAdd('clinician',2); }
  }
  state.gauges.supply = clamp(0.6*state.gauges.supply + 0.4*fill*100, 0, 100);
  if(ae > Math.max(3, lam*1.6)){ gaugeAdd('clinician',-4); }
  P3.units += served; P3.ae += ae; P3.servedTotal += served;
  P3.results.push({label:e.date.replace(/ 20(\d\d)/,' ’$1'), e:e.id, demand, served, cap, fill, ae, recall, trans:e.transition});
  c.ran = true;
  /* render results */
  const body=g('p3-body');
  let html = body.innerHTML.replace(/<div class="btnrow"><button class="btn primary"[^]*$/, '');
  html += `<div class="checkpoint-hd"><span class="cpday mono" style="background:var(--navy-line); color:var(--ink);">RESULTS</span><h3>${e.label}</h3></div>`;
  html += `<div class="stat-strip">
    <div class="stat"><div class="slabel">Demand</div><div class="sfig">${Math.round(demand).toLocaleString()}</div></div>
    <div class="stat"><div class="slabel">Served</div><div class="sfig">${Math.round(served).toLocaleString()}</div></div>
    <div class="stat"><div class="slabel">Fill rate</div><div class="sfig" style="color:${fill>0.9?'var(--green)':fill>0.5?'var(--amber)':'var(--red)'}">${Math.round(fill*100)}%</div></div>
    <div class="stat"><div class="slabel">Adverse events</div><div class="sfig">${ae}</div></div></div>`;
  if(e.transition===180){
    html += P3.accepted ? `<div class="event good"><div class="etag">Real outcome</div><p>Your submission was accepted before Day 180. Under the transition policy, FDA does not intend to object to continued distribution while the submission is under review.${P3.refiled?' You recovered from the refusal by resubmitting.':''}</p></div>`
      : `<div class="event bad"><div class="etag">Real outcome: market exit</div><p>${!P3.sub?'No BLA was filed.':'Your BLA was refused for filing and not recovered in time.'} Without an accepted BLA by Day 180, your emergency authority no longer covers distribution and you must stop. This is the largest compliance and financial hit in the simulation. The real-world analog: an EUA ends when FDA revokes it or the declaration ends, as happened when FDA approved Actemra for COVID-19 on Dec 21, 2022 and revoked that EUA for adults.</p></div>`;
  }
  html += notes.map(n=>`<div class="event ${n.t}"><div class="etag">${n.h}</div><p>${n.p}</p></div>`).join('');
  html += `<div class="paper chartbox"><h4 class="charth">Demand vs. units served</h4>${chartBars(P3.results.map(r=>({l:r.label, a:Math.round(r.demand), b:Math.round(r.served), c:Math.round(r.cap)})), {two:true, aria:'Demand versus units served per period'})}</div>`;
  html += `<div class="paper chartbox"><h4 class="charth">Adverse events and recalls</h4>${chartBars(P3.results.map(r=>({l:r.label, a:r.ae, flag:!!r.recall, note:r.recall?'Recall '+r.recall:''})), {aria:'Adverse events per period; recalls labeled', h:160})}</div>`;
  html += `<div class="gauge-grid" id="p3-gauges"></div>`;
  const last = EPOCHS.slice(c.i+1).every(x=>!epochActive(x));
  html += `<div class="btnrow"><button class="btn primary" onclick="${last?'finishSim()':'nextEpoch()'}">${last?'See the debrief →':'Next period →'}</button></div>`;
  body.innerHTML = html;
  renderGauges('p3-gauges'); updateClock();
  const rs = body.querySelector('.checkpoint-hd:last-of-type');
  const hd = [...body.querySelectorAll('.checkpoint-hd')].pop(); if(hd) hd.scrollIntoView({behavior:'instant', block:'start'});
}

/* ============================================================
   FINISH & SCORES
   ============================================================ */
function grade(score){ if(score>=90) return {l:'A',c:'gradeA'}; if(score>=80) return {l:'B',c:'gradeB'}; if(score>=70) return {l:'C',c:'gradeC'}; if(score>=60) return {l:'D',c:'gradeD'}; return {l:'F',c:'gradeF'}; }
function gpaFromLetter(l){ return {A:4,B:3,C:2,D:1,F:0}[l]; }
function finishSim(){
  const P3=state.p3;
  /* count epochs after the last one run as demand missed (only if sim ended early) */
  computeScores(); inkStamp('final'); goPhase(4); renderPhase4();
}
function computeScores(){
  const p1=state.p1, P3=state.p3, mod=MODALITIES[p1.modality], t=state.test;
  const launch = P3.launchM;
  const spent = p1.capex + state.extra.capex, env = currentEnvelope();
  const speed = clamp(100 - launch*2.5, 3, 100);
  const perK = P3.servedTotal>0 ? P3.ae/(P3.servedTotal/1000) : 0;
  const recI = P3.recalls.filter(r=>r.cls==='I').length, recII = P3.recalls.length-recI;
  const safety = clamp(100 - p1.residual*50 - Math.min(25,perK*6) - recI*15 - recII*5 - t.acceptedFails*5 + (P3.capa==='capa'?5:0) - (P3.marketExit?5:0), 0, 100);
  let comp = (p1.pathwayType==='permanent'?70:55) + (p1.pathwayType==='temporary' ? ((P3.flags.aer803?8:0)+(P3.flags.cr806?8:0)+(P3.accepted?15:0)-(P3.marketExit?35:0)) : 0)
    - P3.findings*8 + (P3.changeCorrect===true?10:P3.changeCorrect===false?-10:0) + (P3.capa==='capa'?8:P3.capa==='wait'?-8:0) + (state.flags.presub?4:0) + (state.sel.dcPct>=K.dcTypical?6:state.sel.dcPct<8?-10:0);
  comp = clamp(comp,0,100);
  const overrun = Math.max(0, spent-env)/env;
  const r = p1.unitCost/K[mod.uc];
  const fin = clamp(100 - overrun*250 - clamp((r-1)*60,0,25) + (r<1?5:0) - (P3.marketExit?20:0),0,100);
  const fillAll = P3.potentialTotal>0 ? P3.servedTotal/P3.potentialTotal : 0;
  const supply = clamp(0.7*fillAll*100 + 0.3*state.gauges.supply - (P3.marketExit?10:0),0,100);
  const reach = P3.potentialTotal>0 ? P3.servedTotal/P3.potentialTotal : 0;
  const access = clamp(reach*100/0.9,0,100);
  const trust = clamp((state.gauges.clinician + state.gauges.patient)/2,0,100);
  state.scores = {'Speed to Patients':speed, 'Patient Safety & Quality':safety, 'Regulatory Compliance':comp, 'Financial':fin, 'Supply Reliability':supply, 'Trust & Access':trust};
  state.summary = {spent, env, perK, recI, recII, fillAll, r, reach};
}
const DIM_DESC = {
  'Speed to Patients':'Months from March 2020 to first units in the field.',
  'Patient Safety & Quality':'Residual risk, usability results, adverse events per 1,000 units, recalls.',
  'Regulatory Compliance':'Pathway fit, change judgment, CAPA handling, inspection findings, transition deadline.',
  'Financial':'Total spend vs. the board envelope, unit cost vs. a typical device, recall costs.',
  'Supply Reliability':'Share of everyone who needed the therapy who actually received it at home, including periods before launch and patients who could not use your presentation.',
  'Trust & Access':'Clinician confidence and patient confidence at the end.'
};

/* ============================================================
   PHASE IV
   ============================================================ */
const REAL_CASES = {
  new:`Genentech took the full-approval route with Actemra (tocilizumab). FDA issued an EUA on June 24, 2021 for hospitalized COVID-19 patients, and approved a supplemental BLA for the same use on December 21, 2022, about 18 months later. The approval was based on randomized trials including RECOVERY and EMPACTA, and FDA revoked the EUA for adults when it approved the BLA. Actemra was already a licensed biologic, so this was a supplement rather than a first BLA, but it shows the real sequence: emergency authority first, then a BLA that replaces it.`,
  modify:`Regeneron and Eli Lilly both moved from request to EUA within weeks in late 2020: both asked FDA on October 7, 2020, FDA authorized Lilly's bamlanivimab on November 9 and Regeneron's casirivimab and imdevimab on November 21. Those first EUAs were for IV infusion. A therapy that ships in a prefilled device must still show FDA how the device part performs for untrained users, even under an EUA.`,
  reuse:`Regeneron and Eli Lilly show how fast emergency authority can be. Both requested EUAs on October 7, 2020, and FDA authorized bamlanivimab on November 9 and casirivimab and imdevimab on November 21, 2020. Neither had a BLA at that point. Lilly's bamlanivimab EUA was revoked on April 16, 2021, a reminder that emergency authority can end for scientific reasons, not only calendar ones.`
};
function buildRealWorldBlurb(){
  const p1=state.p1, P3=state.p3;
  let html = `<p>${REAL_CASES[p1.strategy]}</p>`;
  if(p1.pathwayType==='temporary') html += P3.marketExit
    ? `<p>The deadline you missed was stylized but the risk is real: emergency authority for a biologic ends when FDA revokes it or the declaration ends, and you need a licensed BLA to keep selling. FDA's March 2023 device transition plan used here set a 90/180-day clock.</p>`
    : `<p>You beat the clock: the stylized transition plan gave you until Day 180 (${K.day180}) to get a BLA accepted for filing, the same way real EUA holders had to move to licensure.</p>`;
  else html += `<p>You skipped the transition scramble by getting your BLA approved before you shipped. That is the slower route, and it avoids the risk that emergency authority ends under you.</p>`;
  return html;
}
function lessons(){
  const p1=state.p1,P3=state.p3,t=state.test,S=state.summary,L=[];
  if(P3.launchM>10) L.push(`You launched in ${monthLabel(P3.launchM)}, after the January 2021 peak had passed. ${P3.missedDemand>0?Math.round(P3.missedDemand).toLocaleString()+' units of demand went unserved before launch.':''}`);
  else if(P3.launchM<=6) L.push(`You reached the field by ${monthLabel(P3.launchM)}, early enough to serve the peak with room to spare.`);
  const infoOnly = Object.values(state.sel.risk).filter(v=>v==='info'||v==='accept').length;
  if(infoOnly>=3) L.push(`${infoOnly} of your six hazards were controlled by labeling or accepted. That is the weakest tier of the ISO 14971 hierarchy, and it showed in use errors and adverse events.`);
  if(t.acceptedFails>0) L.push(`You accepted residual risk on ${t.acceptedFails} failed usability task${t.acceptedFails>1?'s':''}. A rework before launch would have cost about ${money(K.hfFixCost)} and ${K.hfFixMonths} months; recalls cost $${K.recallCostII}M–$${K.recallCostI}M.`);
  if(state.review && state.review.techDelay>=3) L.push(`Technology risk added ${state.review.techDelay} months to the needle-free injector program, and you could not know the size in advance. A feasibility study early in development is the usual way to shrink that uncertainty.`);
  if(P3.demandTotal>0 && S.fillAll<0.6) L.push(`You served ${Math.round(S.fillAll*100)}% of total demand. Capacity (${Math.round(p1.capPerMonth).toLocaleString()} units/month) was the constraint. For scale, GM/Ventec reached ~${K.capGMVentec.toLocaleString()}/month and Ford/GE ~${K.capFordGE.toLocaleString()}/month on ventilators.`);
  if(P3.drugPivot==='double') L.push('Giving two injections avoided a new dose qualification, but every patient needed two doses, which stretched supply and added use-error and needle-stick exposure.');
  else if(P3.drugPivot) L.push(P3.drugPivot==='easy'?'Your flexible dose configuration let you absorb the variant-driven dose update cheaply.':'A single-dose presentation made the variant-driven dose update slow and costly.');
  if(S.spent>S.env) L.push(`You spent ${money(S.spent)} against a ${money(S.env)} envelope. A new device averages about $31M to develop (Makower 2010) and the BLA fee alone is $4.7M, so a combination-product program can exceed a typical board envelope.`);
  { const mm=MODALITIES[p1.modality]; if(mm.uptake<0.8) L.push(`${mm.name} was quick to develop but only about ${Math.round(mm.uptake*100)}% of patients were willing and able to use it at home, so ${Math.round((1-S.reach)*100)}% of everyone who needed the therapy did not receive it.`); else if(mm.effort>=4 && P3.launchM>12) L.push(`${mm.name} is easy for patients, but its technical and regulatory effort pushed launch to ${monthLabel(P3.launchM)}. Ease of use and speed trade off directly.`); }
  if(P3.marketExit) L.push('You missed the Day 180 transition deadline. Filing early leaves room to recover from a refuse-to-accept decision.');
  if(!L.length) L.push('A balanced run. Compare your radar below against alternative strategies.');
  return L.slice(0,4);
}
function renderPhase4(){
  const sc=state.scores, p1=state.p1, P3=state.p3, S=state.summary;
  const grades={}; let sum=0;
  Object.entries(sc).forEach(([k,v])=>{ grades[k]=grade(v); sum+=gpaFromLetter(grades[k].l); });
  const gpa=(sum/6).toFixed(2); state.gpa=gpa;
  g('gpa-val').textContent=gpa; g('gpa-val').style.color = gpa>=3.5?'#2E7D46': gpa>=2.5?'#0A7C8C': gpa>=1.5?'#B8862F':'#C73E3A';
  g('final-radar').innerHTML = chartRadar(sc);
  g('final-scorecard').innerHTML = Object.entries(sc).map(([k,v])=>`<div class="scoreitem"><div class="sihead"><div class="siname">${k}</div><div class="sigrade ${grades[k].c}">${grades[k].l} <small class="mono" style="font-size:12px;">${Math.round(v)}</small></div></div><div class="sidesc">${DIM_DESC[k]}</div></div>`).join('');
  g('final-lessons').innerHTML = '<ul class="lessons">'+lessons().map(l=>`<li>${l}</li>`).join('')+'</ul>';
  g('final-timeline').innerHTML = chartTimeline({launch:P3.launchM, h:180}) + `<p class="section-sub" style="margin-top:6px;">Demand curve: US hospitalization index (Jan 2021 peak = 100). Amber line: your launch.</p>`;
  g('final-demand').innerHTML = P3.results.length ? chartBars(P3.results.map(r=>({l:r.label,a:Math.round(r.demand),b:Math.round(r.served),c:Math.round(r.cap)})),{two:true,aria:'Demand versus served across all periods'}) : '<p>No periods were served.</p>';
  const mod=MODALITIES[p1.modality];
  const eqCap = Math.round(p1.capPerMonth/mod.capScale);
  g('final-bench').innerHTML = `<table class="tbl"><thead><tr><th>Measure</th><th>You</th><th>Real company reference</th></tr></thead><tbody>
    <tr><td>Peak output (ventilator-class equivalent units/month)</td><td class="mono">${eqCap.toLocaleString()}</td><td>Ford/GE ~${K.capFordGE.toLocaleString()} · GM/Ventec ~${K.capGMVentec.toLocaleString()} · Airon (before partnering) ~${K.capAiron}</td></tr>
    <tr><td>Unit cost (${mod.name})</td><td class="mono">$${Math.round(p1.unitCost).toLocaleString()}</td><td>Ventilators: Ford/GE $${K.ucFordGE.toLocaleString()} · GM/Ventec $${K.ucGM.toLocaleString()} · GE advanced $${K.ucGEAdv.toLocaleString()}. Your device is simpler than a ventilator.</td></tr>
    <tr><td>Time from start to first units</td><td class="mono">${Math.round(P3.launchM*4.35)} weeks</td><td>Ford/GE: 50,000 units in 100 days · GM/Ventec: 30,000 units in 154 days (both started with an already-cleared design)</td></tr>
    <tr><td>Total spend</td><td class="mono">${money(S.spent)}</td><td>Makower 2010: new device ~$31M · BLA fee FY2026: $4.68M</td></tr>
    <tr><td>Adverse events per 1,000 units</td><td class="mono">${S.perK.toFixed(2)}</td><td>Real per-unit rates are not published; the model rate is an assumption. FDA logged ~56,000 pump reports in 2005–2009.</td></tr></tbody></table>`;
  g('recap-box').innerHTML = `
    <p><b>Device:</b> ${mod.name} delivering ${mod.drugClass}</p>
    <p><b>Regulatory pathway:</b> <b>${PATHWAYS[p1.pathway].name}</b> (${p1.pathwayType==='temporary'?'temporary authority':'permanent licensure'})</p>
    <p><b>Product type:</b> ${COMBO[MODALITIES[p1.modality].combo].label} · <b>Drug plan:</b> ${DRUGPLANS[state.sel.drug].name} · <b>Stability:</b> ${STABPLANS[state.sel.stab].name} (shelf life ${p1.shelf} months)</p>
    <p><b>Manufacturing:</b> ${MFG[state.sel.mfg].name}</p>
    <p><b>Device features:</b> ${COMP_ORDER.map(c=>COMPS[c].label+': '+(p1.strategy==='reuse'?'as cleared':MODALITIES[p1.modality].locks.includes(c)?'not applicable':COMPS[c].opts.find(o=>o.k===state.sel.comps[c]).n)).join(' · ')}</p>
    <p><b>Risk control:</b> risk-control points ${riskGameScore(state.sel).pts}/${RISK_POINTS} (residual risk index ${Math.round(p1.residual*100)})</p>
    <p><b>Launch:</b> ${monthLabel(P3.launchM)} · <b>Units served:</b> ${Math.round(P3.units).toLocaleString()} · <b>Adverse events:</b> ${P3.ae} · <b>Recalls:</b> ${P3.recalls.length?P3.recalls.map(r=>'Class '+r.cls).join(', '):'none'} · <b>Findings:</b> ${P3.findings}</p>
    <p><b>Total spend:</b> ${money(S.spent)} against a ${money(S.env)} envelope</p>
    ${P3.marketExit?'<p style="color:var(--red);"><b>Outcome: forced market exit</b> at Day 180.</p>':''}`;
  g('realworld-box').innerHTML = buildRealWorldBlurb();
  g('cert-name').textContent = state.playerName || g('playername').value || 'CMC Leader';
  g('cert-detail').innerHTML = `Composite GPA ${gpa} · ${new Date().toLocaleDateString()}<br>${mod.name} · ${PATHWAYS[p1.pathway].name}`;
}
function exportResults(){
  const p1=state.p1, s=state.scores, P3=state.p3;
  let txt='DRUG-DEVICE COMBINATION PRODUCT REGULATORY SIMULATOR — RESULTS\n'+'='.repeat(40)+'\n\n';
  txt+=`CMC Leader: ${state.playerName||g('playername').value||'CMC Leader'}\n\n`;
  txt+=`Device: ${MODALITIES[p1.modality].name}\nPathway: ${PATHWAYS[p1.pathway].name}\nManufacturing: ${MFG[state.sel.mfg].name}\n`;
  txt+=`Residual risk index ${Math.round(p1.residual*100)}\n\n`;
  txt+=`Launch: ${monthLabel(P3.launchM)}\nSpend: ${money(state.summary.spent)} / ${money(state.summary.env)}\nUnits served: ${Math.round(P3.units)}\nAdverse events: ${P3.ae}\nRecalls: ${P3.recalls.length}\nMarket exit: ${P3.marketExit?'YES':'no'}\n\nSCORECARD\n${'-'.repeat(40)}\n`;
  Object.entries(s).forEach(([k,v])=>{ txt+=`${k}: ${grade(v).l} (${Math.round(v)}/100)\n`; });
  txt+=`\nGPA: ${state.gpa}\n\nLessons:\n`+lessons().map(l=>'- '+l).join('\n')+'\n';
  saveFile('combination-product-simulator-results.txt', txt);
}
async function saveFile(filename,data){
  try{ const dl=await claude.use('downloads'); if(!dl){ alert('File saving is not available in this view.'); return; } await dl.save({filename,data}); }
  catch(e){ if(!e||e.code!=='declined') console.error(e); }
}
function downloadCertificate(){
  const c=document.createElement('canvas'); c.width=1000; c.height=650; const ctx=c.getContext('2d');
  ctx.fillStyle='#FFFFFF'; ctx.fillRect(0,0,1000,650); ctx.strokeStyle='#0A7C8C'; ctx.lineWidth=8; ctx.strokeRect(20,20,960,610); ctx.lineWidth=2; ctx.strokeRect(34,34,932,582);
  ctx.fillStyle='#5E7886'; ctx.font='16px monospace'; ctx.textAlign='center'; ctx.fillText('COMBINATION PRODUCT REGULATORY SIMULATOR · CERTIFICATE OF COMPLETION',500,100);
  ctx.fillStyle='#14323F'; ctx.font='bold 44px sans-serif'; ctx.fillText(state.playerName||g('playername').value||'CMC Leader',500,190);
  ctx.font='16px sans-serif'; ctx.fillStyle='#3E5866'; const p1=state.p1;
  ['Composite GPA: '+state.gpa, MODALITIES[p1.modality].name, PATHWAYS[p1.pathway].name, new Date().toLocaleDateString()].forEach((l,i)=>ctx.fillText(l,500,250+i*34));
  c.toBlob(b=>{ if(b) saveFile('combination-product-simulator-certificate.png',b); },'image/png');
}
function resetSim(){ location.reload(); }

/* ============================================================
   DATA & ASSUMPTIONS PAGE
   ============================================================ */
function renderDataPage(){
  const tagName={A:'Anchored',D:'Derived',S:'Assumption'};
  const fmt=(v,u)=> typeof v==='number' ? (v>=1000?v.toLocaleString():(Math.round(v*1000)/1000)) + ' ' + u : v;
  const counts={A:0,D:0,S:0}; KMETA.forEach(k=>counts[k.tag]++);
  g('data-body').innerHTML = `
    <div class="data-legend"><span class="dtag A">Anchored</span> ${counts.A} figures taken from a published source
      <span class="dtag D">Derived</span> ${counts.D} calculated from anchored figures
      <span class="dtag S">Assumption</span> ${counts.S} simulation parameters with no published equivalent</div>
    <table class="tbl dtbl"><thead><tr><th>Parameter</th><th>Value</th><th></th><th>Source or reasoning</th></tr></thead><tbody>
    ${KMETA.map(k=>`<tr><td>${k.label}</td><td class="mono">${fmt(k.val,k.unit)}</td><td><span class="dtag ${k.tag}">${tagName[k.tag]}</span></td><td>${k.src}</td></tr>`).join('')}
    </tbody></table>
    <div class="paper" style="margin-top:20px;">
      <h4 style="margin-bottom:6px;">Model notes and honest limits</h4>
      <ul class="lessons">
        <li><b>Demand curve.</b> The hospitalization index is anchored at three points (Jan 2021 peak 142,246 = 100; Sept 2021 more than 104,000 ≈ 73; Omicron a record above the Jan 2021 peak). Values between these points, and all of 2020 and 2022–2023, are interpolated and should be read as the shape of the waves, not exact counts.</li>
        <li><b>Home-use tradeoffs.</b> The patient uptake, use-error and technical-effort values for each presentation (vial + syringe kit, vial only, prefilled syringe, autoinjector, needle-free injector) are assumptions that encode a direction supported by the human-factors literature: easier-to-use devices cost more development time and regulatory effort. The sizes are not published figures. The hospitalization index is used as a proxy for treatment demand.</li>
        <li><b>Per-unit demand and adverse-event rates.</b> No public source gives the number of units of a given device a pandemic needs, or per-unit adverse-event rates. These are assumptions chosen so trade-offs behave plausibly. FDA's infusion-pump record (≈56,000 reports and 87 recalls in 2005–2009; 14 Class I, 70 Class II) anchors the mix of recall classes and the causes, not the rate.</li>
        <li><b>Design controls and human factors.</b> Spending is fixed at the benchmark shares (12% for design controls and QMS, 6% for human factors) rather than chosen by the player. The quality-system requirement that keeps applying whatever the pathway follows FDA's QMSR (ISO 13485:2016 folded into 21 CFR 820) and 21 CFR Part 4 for combination products.</li>
        <li><b>Cost scale.</b> Program costs come from Makower et al. 2010, a survey of innovative startup devices; large manufacturers modifying cleared devices can be much cheaper or more expensive. Costs are in nominal dollars for scale, not adjusted.</li>
        <li><b>EUA timing.</b> For simplicity, the simulation uses FDA's Day 0/90/180 device transition clock as the deadline for an EUA holder to get a BLA accepted for filing. In reality, a biologic EUA ends when FDA revokes it (for example when the BLA is approved) or when the §564 declaration is terminated.</li>
        <li><b>Stability.</b> The cost, time, shelf life and chance of a late stability finding for each program, and the 1.5x risk multiplier for drugs stored in a device, are assumptions. The direction follows ICH Q1A(R2) and Q5C (stability testing, including for biologics) and FDA's container closure guidance: shelf life must be supported by stability data on the final container.</li>
        <li><b>Combination-product effects.</b> The extra chance of an FDA information request (+12 points for single-entity, +5 for co-packaged), and the base chances for each pathway, are assumptions. The classifications themselves follow 21 CFR 3.2(e). The therapy is treated as a monoclonal antibody, so CDER is the lead center.</li>
        <li><b>Usability test rule</b> (two or more errors = fail) is a teaching simplification; FDA does not publish a pass threshold.</li>
        <li><b>For instructors:</b> every assumption above can be edited at the top of the simulation's calibration table. Please review the assumptions before using scores for grading.</li>
      </ul></div>
    <div class="paper" style="margin-top:14px;">
      <h4 style="margin-bottom:6px;">Sources</h4>
      <ul class="lessons">
        <li>FDA, PDUFA user fee rates for FY2026 (application fee requiring clinical data: $4,682,003).</li>
        <li>FDA, PDUFA VII performance goals (standard: 10 months, priority: 6 months, each after the 60-day filing date).</li>
        <li>21 CFR Part 3 (product jurisdiction; combination product definitions in 3.2(e)) and 21 CFR Part 4 (cGMP and postmarketing requirements for combination products); FDA, <i>Principles of Premarket Pathways for Combination Products</i> (2022).</li>
        <li>FDA EUA actions for bamlanivimab (Nov 9, 2020), casirivimab and imdevimab (Nov 21, 2020) and Actemra (EUA Jun 24, 2021; BLA supplement approved Dec 21, 2022).</li>
        <li>Makower, J., Meer, A., Denend, L., <i>FDA Impact on U.S. Medical Technology Innovation</i> (2010).</li>
        <li>FDA, <i>White Paper: Infusion Pump Improvement Initiative</i> (2010): adverse event reports and recalls, 2005–2009. Used as the closest public proxy for drug-delivery device recalls.</li>
        <li>FDA, <i>Transition Plan for Medical Devices That Fall Within Enforcement Policies Issued During the COVID-19 PHE</i> (Mar 27, 2023).</li>
        <li>21 CFR 601.12 (changes to an approved BLA).</li>
        <li>ICH Q1A(R2) and Q5C (stability testing of drug substances, products and biotechnological products).</li>
        <li>FDA, <i>Applying Human Factors and Usability Engineering to Medical Devices</i> (2016).</li>
        <li>ASPE, Dec 2024 brief on vaccine development costs (average out-of-pocket vaccine R&amp;D $155.8M; Phase 3 alone $104.4M). Context for the scale of validation spending.</li>
        <li>ISO 14971 (risk management for medical devices) — risk-control hierarchy.</li>
        <li>HHS COVID-19 hospital reporting (peak and wave figures); FDA announcement limiting REGEN-COV and bamlanivimab/etesevimab (Jan 24, 2022).</li>
        <li>Ford/GE Healthcare, GM/Ventec Life Systems, Medtronic (PB560) and Airon Corp. public announcements, 2020.</li>
        <li>Sertkaya, Beleche &amp; Jessup, HHS ASPE Brief (Dec 2024); Light &amp; Lexchin, <i>J R Soc Med</i> (2021).</li>
        <li>ClariMed human-factors vendor estimate for late-stage redesign (illustrative only).</li>
      </ul></div>`;
}

/* ============================================================
   INIT
   ============================================================ */
function init(){
  renderRail(0); renderStamps(); figJourney();
  COMP_ORDER.forEach(c=>{ state.sel.comps[c]=null; });
  renderAllP1();
  g('playername').addEventListener('input',e=>{ state.playerName=e.target.value; });
}
init();
