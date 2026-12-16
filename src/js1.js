/* ============================================================
   CALIBRATION TABLE — every model number lives here.
   tag: A = anchored to a published figure, D = derived from anchors, S = simulation assumption
   ============================================================ */
const K = {};
const KMETA = [];
function cal(id, label, val, unit, tag, src){ K[id]=val; KMETA.push({id,label,val,unit,tag,src}); }

/* FDA fees and review performance */
cal('feeBLA','FDA user fee — BLA with clinical data (PDUFA)',4.682003,'$M','A','FDA FY2026 PDUFA application fee requiring clinical data: $4,682,003. No fee applies to an EUA.');
cal('ttdBLAPri','BLA priority review: 60-day filing period plus review',8,'months','D','PDUFA goal for priority original BLAs: action within 6 months of the 60-day filing date, so about 8 months from receipt');
cal('ttdBLAStd','BLA standard review: 60-day filing period plus review',12,'months','D','PDUFA goal for standard original BLAs: action within 10 months of the 60-day filing date, so about 12 months from receipt');
cal('ttdEUA','EUA authorization time for a COVID-19 antibody',1.25,'months','D','Eli Lilly and Regeneron requested EUAs on Oct 7, 2020; FDA authorized bamlanivimab on Nov 9 and casirivimab/imdevimab on Nov 21, 2020 (about 1 to 1.5 months)');
cal('rtaMonths','Acceptance (refuse-to-accept) review',0.5,'months','S','Assumption of ~15 days; FDA transition plan requires submission to be ACCEPTED before Day 180');
cal('aiMonths','Extra months when FDA issues an additional-information request',1.5,'months','D','MDUFA avg. total time (112 d) exceeds the 90 FDA-day goal because the clock stops while sponsors respond');

/* Development cost & time */
cal('dev510k','Device and CMC development program, new design (proxy)',31,'$M','A','Makower et al. 2010, FDA Impact on U.S. Medical Technology Innovation: ~$31M average total for an innovative device. Used here as the proxy for the device and CMC development program that sits inside a combination-product BLA.');
cal('modFrac','Cost of modifying a cleared device, as share of new-device 510(k) cost',0.25,'ratio','S','Assumption');
cal('reuseCost','Cost of reusing a cleared device as-is (labeling, EUA package, quality records)',2,'$M','S','Assumption');
cal('devMonthsNew','Design, V&V time — new device',12,'months','S','Assumption (Makower reports ~10 months of FDA-side time for 510(k) devices on top of development)');
cal('devMonthsModify','Design, V&V time — modified device',3,'months','S','Assumption');
cal('devMonthsReuse','Preparation time — reused device',0.5,'months','S','Assumption');
cal('dcTypical','Design controls & QMS share of program cost (recommended)',12,'%','S','Assumption used as the benchmark for the slider');
cal('hfTypical','Human-factors share of program cost (recommended)',6,'%','S','Assumption used as the benchmark for the slider');
cal('envelope','Board capex envelope',75,'$M','S','Assumption: sized so a BLA program with a new device fits, but little else');

/* Late human-factors rework */
cal('hfFixCost','Design fix after failed summative usability test',3,'$M','S','Vendor estimate (ClariMed) for late-stage human-factors redesign is $2–5M and 6–12 months; low end used because the fix happens before launch');
cal('hfFixMonths','Design fix + retest time',3,'months','S','Same vendor estimate: 6–12 months at the late stage; shortened because only the failed tasks are reworked');
cal('hfN','Participants per user group in summative usability test',15,'people','A','FDA 2016 human-factors guidance: at least 15 participants per distinct user group');

/* Manufacturing capacity & unit cost */
cal('capAiron','Airon baseline output (pre-pandemic)',90,'units/mo','A','Airon Corp. built ~3 ventilators per day before partnering with Ford/GE (3/day ≈ 90/month)');
cal('capFordGE','Ford + GE Healthcare ventilator output',15000,'units/mo','A','50,000 units in 100 days at Ford Rawsonville');
cal('capGMVentec','GM + Ventec VOCSN output',5900,'units/mo','A','30,000 units in 154 days (~5,900 per 30.4-day month)');
cal('ucFordGE','Unit cost — Ford/GE (Airon design)',6720,'$','A','Ford/GE Healthcare, 2020');
cal('ucGM','Unit cost — GM/Ventec VOCSN',16300,'$','A','GM/Ventec, 2020 federal contract average');
cal('ucGEAdv','Unit cost — GE advanced ventilator',26600,'$','A','Reported 2020 federal ventilator contract pricing (GE advanced ventilator)');
cal('capRetrofit','Capacity: retrofit existing line (baseline device class)',300,'units/mo','D','About 3x the Airon baseline');
cal('capNewline','Capacity: new dedicated line',6000,'units/mo','D','Matches the GM/Ventec scale-up output (~5,900/mo)');
cal('capCMO','Capacity: contract-manufacturer surge',15000,'units/mo','D','Matches the Ford/GE output (~15,000/mo)');
cal('rampRetro','Ramp to full output: retrofit',1,'months','S','Assumption');
cal('rampNew','Ramp to full output: new line',4.5,'months','S','Assumption');
cal('rampCMO','Ramp to full output: CMO surge',3.3,'months','D','Ford/GE ~100 days to full volume');
cal('ucVial','Base unit cost: vial + syringe kit',4,'$','S','Assumption (vial, syringe, needle, swabs)');
cal('ucVialOnly','Base unit cost: vial only',2.5,'$','S','Assumption (vial and stopper only; the patient or pharmacy supplies the syringe)');
cal('ucSyringe','Base unit cost: prefilled syringe',6,'$','S','Assumption (glass syringe, needle shield, plunger)');
cal('ucJet','Base unit cost: needle-free jet injector',90,'$','S','Assumption');
cal('ucAuto','Base unit cost: autoinjector',14,'$','S','Assumption (disposable pen)');
cal('mfgCapexRetro','Capex: retrofit',4,'$M','S','Assumption');
cal('mfgCapexNew','Capex: new line',18,'$M','S','Assumption');
cal('mfgCapexCMO','Capex: CMO surge',8,'$M','S','Assumption');

/* Demand — hospitalization index, Jan 2021 peak = 100 */
cal('hospPeak','US COVID-19 hospitalizations, Jan 2021 peak',142246,'patients','A','HHS hospital reporting — index = 100');
cal('hospSep21','US COVID-19 hospitalizations, Sept 1 2021 (Delta)',104000,'patients','A','HHS hospital reporting: more than 104,000 → index ≈ 73');
cal('hospOmicron','Omicron, January 2022',112,'index','S','Record hospitalizations (above Jan 2021) are documented; the 112 index value is an approximation');
cal('hospOther','All other months of the demand curve',0,'index','S','Interpolated between anchored peaks — see curve notes below');
cal('peakDoses','Peak monthly demand for the therapy at the Jan 2021 wave (index 100)',60000,'doses/mo','S','Assumption: no public figure exists for a hypothetical home-use therapy. The hospitalization index is used as a proxy for treatment demand');

/* Safety & post-market */
cal('aeReports','Drug-delivery device proxy: infusion-pump adverse event reports 2005–2009',56000,'reports','A','FDA Infusion Pump Improvement Initiative white paper (2010)');
cal('recallsTotal','Drug-delivery device proxy: infusion-pump recalls 2005–2009',87,'recalls','A','Same FDA white paper: 87 recalls; 14 Class I, 70 Class II');
cal('pClassI','Share of recalls that are Class I',0.16,'ratio','A','14 of 87');
cal('aeBase','Adverse events per 1,000 units per quarter at unmitigated risk',2.0,'per 1,000','S','Assumption; causes in FDA data were software, user interface and mechanical/electrical');
cal('pRecallBase','Baseline recall probability per quarter in market',0.04,'prob.','S','Assumption');
cal('recallCostII','Cost of a Class II recall',2,'$M','S','Assumption');
cal('recallCostI','Cost of a Class I recall',12,'$M','S','Assumption');

/* Real dates */
cal('pheEnd','End of COVID-19 public health emergency (transition Day 0)','May 11, 2023','date','A','FDA transition guidance (Mar 27, 2023)');
cal('day90','Transition Day 90','Aug 9, 2023','date','A','FDA transition guidance');
cal('day180','Transition Day 180','Nov 7, 2023','date','A','FDA transition guidance');
cal('mabLimit','FDA limits REGEN-COV and bamlanivimab/etesevimab','Jan 24, 2022','date','A','FDA announcement: not authorized in regions with high Omicron frequency');
cal('ventEUA','FDA umbrella EUA for ventilators','Mar 24, 2020','date','A','FDA, 2020');
cal('pb560','Medtronic PB560 design-file registrations',90000,'people','A','Medtronic, Mar 2020 (first two weeks)');
cal('aspeRD','Average vaccine R&D out-of-pocket cost (context)',155.8,'$M','A','HHS ASPE Brief, Dec 2024; Phase 3 trials alone avg. $104.4M');

const CAL_DATES = [
  {m:5, label:'Aug 2020'},{m:10,label:'Jan 2021'},{m:18,label:'Sep 2021'},{m:22,label:'Jan 2022'},
  {m:32,label:'Nov 2022'},{m:38,label:'May 11, 2023'},{m:41,label:'Aug 9, 2023'},{m:44,label:'Nov 7, 2023'}
];
const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
function monthLabel(m){ /* m months after March 2020 */
  const mm = Math.max(0, Math.round(m));
  const idx = 2 + mm;
  return MONTHS[idx%12] + ' ' + (2020 + Math.floor(idx/12));
}

/* Hospitalization demand index by month after Mar 2020 (peak Jan 2021 = 100) */
const HOSP_POINTS = [[0,5],[1,38],[2,28],[5,40],[7,36],[10,100],[13,45],[16,15],[18,73],[20,35],[22,112],[25,20],[28,40],[32,30],[34,35],[38,8],[44,10]];
function hospIndex(m){
  for(let i=0;i<HOSP_POINTS.length-1;i++){
    const a=HOSP_POINTS[i], b=HOSP_POINTS[i+1];
    if(m>=a[0] && m<=b[0]) return a[1] + (b[1]-a[1])*(m-a[0])/(b[0]-a[0]);
  }
  return HOSP_POINTS[HOSP_POINTS.length-1][1];
}

/* ============================================================
   CHOICES
   ============================================================ */
const MODALITIES = {
  vial:{key:'vial', combo:'copack', name:'Vial + Syringe Kit', drugClass:'the home-use COVID-19 therapy', riskClass:'Co-packaged combination product', icon:'vial', uc:'ucVial', peak:'peakDoses', capScale:12, mab:true,
    uptake:0.60, hfMult:1.5, devAdd:-6, costMult:0.6, drugFit:0.0, ease:2, effort:1, locks:['power','ui'], flexFree:true, paths:['eua','blaPriority','blaStandard'],
    fact:'You supply the vial and a cleared syringe together, so the patient has the right parts. But they must still draw up the dose, remove air and keep it sterile. Many people will not try that at home.'},
  vialonly:{key:'vialonly', combo:'none', name:'Vial Only (patient sources syringe)', drugClass:'the home-use COVID-19 therapy', riskClass:'Biologic only (not a combination product)', icon:'vialonly', uc:'ucVialOnly', peak:'peakDoses', capScale:14, mab:true,
    uptake:0.40, hfMult:2.1, devAdd:-8, costMult:0.5, drugFit:0.0, ease:1, effort:1, locks:['power','ui','safety','needle'], flexFree:true, paths:['eua','blaPriority','blaStandard'],
    fact:'The cheapest and fastest route: you ship only the vial and the patient or pharmacy finds a syringe and needle. You avoid device supply, but the wrong syringe size, dose errors and supply gaps become the patient\'s problem, so fewer people can use it.'},
  syringe:{key:'syringe', combo:'single', name:'Prefilled Syringe', drugClass:'the home-use COVID-19 therapy', riskClass:'Single-entity combination product', icon:'syringe', uc:'ucSyringe', peak:'peakDoses', capScale:10, mab:true,
    uptake:0.80, hfMult:1.0, devAdd:0, costMult:0.85, drugFit:0.05, ease:3, effort:2, locks:['power','ui'], flexFree:false, paths:['eua','blaPriority','blaStandard'],
    fact:'The dose is measured and sealed at the factory, so there is no drawing up. Needs a filling line and drug–container testing (silicone oil, glass). Patients still handle a needle.'},
  autoinjector:{key:'autoinjector', combo:'single', name:'Autoinjector', drugClass:'the home-use COVID-19 therapy', riskClass:'Single-entity combination product', icon:'autoinjector', uc:'ucAuto', peak:'peakDoses', capScale:8, mab:true,
    uptake:0.95, hfMult:0.7, devAdd:4, costMult:1.0, drugFit:0.05, ease:5, effort:4, locks:[], flexFree:false, paths:['eua','blaPriority','blaStandard'],
    fact:'The needle is hidden and the dose is automatic. The easiest for patients, but it adds a spring mechanism, design verification, a combination-product review and a strict human-factors validation.'},
  jet:{key:'jet', combo:'single', name:'Needle-Free Injector', drugClass:'the home-use COVID-19 therapy', riskClass:'Single-entity combination product', icon:'jet', uc:'ucJet', peak:'peakDoses', capScale:2.5, mab:true,
    uptake:0.90, hfMult:0.9, devAdd:8, costMult:1.4, drugFit:0.15, ease:4, effort:5, techRisk:true, locks:['needle'], flexFree:false, paths:['eua','blaPriority','blaStandard'],
    fact:'No needle, which suits needle-averse patients. It is the hardest to develop: novel technology, few predicates, and viscous drugs are difficult to deliver. Positioning errors cause wet injections. Technology risk: because the technology is unproven for this drug, the timeline carries an unknown extra delay that only shows up late.'}
};
cal('techRiskMax','Needle-free injector technology-risk delay (maximum)',14,'months','S','Assumption: novel nozzle, drug-viscosity and dose-delivery problems add an unknown delay. The size is not a published figure; typical delays are shorter than the maximum.');
Object.values(MODALITIES).forEach(m=>{
  cal('uptake_'+m.key,'Patient uptake — '+m.name,m.uptake,'ratio','S','Assumption: share of eligible patients willing and able to self-administer this presentation at home');
  cal('hfMult_'+m.key,'Home use-error multiplier — '+m.name,m.hfMult,'x','S','Assumption: relative likelihood of use errors by untrained home users');
  cal('devAdd_'+m.key,'Extra design time vs. baseline — '+m.name,m.devAdd,'months','S','Assumption: technical complexity of this presentation (new-device case; scaled down to half for modify and 40% for reuse)');
  cal('costMult_'+m.key,'Program cost multiplier — '+m.name,m.costMult,'x','S','Assumption relative to the Makower averages');
  cal('capScale_'+m.key,'Manufacturing throughput scale — '+m.name,m.capScale,'x','S','Assumption relative to a ventilator-class line (simpler devices make more units per line)');
});

const STRATEGIES = {
  new:{key:'new', name:'Design a New Device', note:'Purpose-built from a blank sheet. Full control — but no shortcuts through existing tooling or a cleared quality system.',
    fact:'No major 2020 device response started from zero. Ford and GM instead built capacity for other companies\' already-cleared designs.'},
  modify:{key:'modify', name:'Modify an Existing Cleared Device', note:'Adapt something already on the market: new labeling, a new indication, possibly new materials or software.',
    fact:'Medtronic open-sourced its already-cleared PB560 ventilator design in March 2020 so others could adapt and build it.'},
  reuse:{key:'reuse', name:'Reuse an Existing Device As-Is', note:'Push an already-cleared device into the field essentially unchanged under emergency or enforcement-discretion authority. Hardware options are locked.',
    fact:'Ford/GE licensed Airon\'s cleared ventilator and built 50,000 units in 100 days; GM scaled Ventec\'s cleared VOCSN 80x.'}
};

const PATHWAYS = {
  eua:{key:'eua', name:'Emergency Use Authorization (EUA)', type:'temporary', monthsK:'ttdEUA',
    note:'The fastest legal route during a declared emergency: FDA authorizes the biologic (and its delivery device) on the totality of evidence, with no BLA yet. Temporary, and it ends when the §564 declaration ends or FDA revokes it. You still have to file a BLA to keep selling.'},
  blaPriority:{key:'blaPriority', name:'BLA: Priority Review', type:'permanent', monthsK:'ttdBLAPri',
    note:'Full licensure of the biologic under section 351(a) of the Public Health Service Act. Priority designation (for a serious condition with a significant improvement) gives a 6-month review goal after the 60-day filing period. Permanent, and expensive.'},
  blaStandard:{key:'blaStandard', name:'BLA: Standard Review', type:'permanent', monthsK:'ttdBLAStd',
    note:'The same full licensure with the standard goal: 10 months after the 60-day filing period. Permanent, with the longest review time. Use it when you do not expect priority designation.'}
};
cal('shelfAccel','Shelf life granted with accelerated data only (provisional)',6,'months','S','Assumption: a provisional shelf life while real-time data accumulate; shelf life must be supported by stability data (ICH Q1A(R2) and Q5C for biologics)');
cal('shelfReal6','Shelf life with 6 months of real-time data',12,'months','S','Assumption: FDA and ICH allow shelf life to be extended as long-term data accrue');
cal('shelfFull','Shelf life with full real-time program',24,'months','S','Assumption: a 2-year refrigerated shelf life is a common target for monoclonal antibody products');
const STABPLANS = {
  accel:{key:'accel', name:'Accelerated and stress data only; provisional shelf life', cost:0.4, months:0, shelfK:'shelfAccel', risk:0.35,
    note:'Fastest. Short provisional shelf life. Real-time and in-use behavior of the drug in the final container is still unknown.'},
  real6:{key:'real6', name:'6 months of real-time plus accelerated; extend shelf life later', cost:1.3, months:1, shelfK:'shelfReal6', risk:0.20,
    note:'Real-time data at the labeled storage condition and accelerated data on the final container. Shelf life is extended as more data arrive.'},
  full:{key:'full', name:'Full program: real-time, in-use and excursion studies on the final device', cost:2.8, months:3, shelfK:'shelfFull', risk:0.08,
    note:'Longest and most expensive. Gives the longest shelf life and the data to label what happens when a patient leaves the dose out of the refrigerator.'}
};
const STABMULT = {none:0.8, copack:1.0, single:1.5};
const COMBO = {
  none:{label:'Not a combination product', cfr:'', 
    body:'You license only the biologic. The syringe the patient uses is a separate device that you do not supply, so there is no device constituent part in your application and no device review.',
    ai:0, eua:0},
  copack:{label:'Co-packaged combination product', cfr:'21 CFR 3.2(e)(2)',
    body:'FDA lists a vial packaged with a syringe as a co-packaged combination product. CDER is the lead center for the BLA. The kit is reviewed as one product, but you can rely on the syringe\'s existing 510(k) clearance, so the device questions are limited.',
    ai:0.05, eua:0.03},
  single:{label:'Single-entity combination product', cfr:'21 CFR 3.2(e)(1)',
    body:'A prefilled syringe, autoinjector or jet injector is physically combined with the drug, so FDA treats it as one product. CDER leads the BLA and consults CDRH. There is no separate 510(k): design controls, verification and validation, human-factors data and the drug-device compatibility work all go into the BLA, and 21 CFR Part 4 applies the device quality-system requirements alongside drug GMP.',
    ai:0.12, eua:0.06}
};

const DRUGPLANS = {
  asis:{key:'asis', name:'Use the current formulation; rely on supplier data', cost:0.3, months:0, risk:0.30, note:'Cheapest. Leaves extractables/leachables, adsorption and stability questions open.'},
  study:{key:'study', name:'Run drug–device compatibility studies', cost:1.8, months:2, risk:0.08, note:'Extractables/leachables, stability and dose-delivery accuracy with your materials.'},
  reform:{key:'reform', name:'Reformulate for the device', cost:6, months:5, risk:0.05, note:'Tune viscosity, volume and excipients to the device. Slowest and costliest; lowest residual risk.'}
};

const MFG = {
  retrofit:{key:'retrofit', name:'Retrofit Existing Line', capexK:'mfgCapexRetro', capK:'capRetrofit', rampK:'rampRetro', monthsAdd:0.5, note:'Cheapest, fastest — capped by whatever footprint you already have.'},
  newline:{key:'newline', name:'Build a New Dedicated Line', capexK:'mfgCapexNew', capK:'capNewline', rampK:'rampNew', monthsAdd:3, note:'Highest capex, slowest to spin up — most durable capacity once running.'},
  cmo:{key:'cmo', name:'Contract Manufacturer (CMO) Surge', capexK:'mfgCapexCMO', capK:'capCMO', rampK:'rampCMO', monthsAdd:1.5, note:'Fast to scale — but you\'re one supply agreement away from a shortage.'}
};

/* Component picker: cost = % of base unit cost; months; hf = use-error multiplier; sw = software/cyber exposure; chip = supply exposure; risk = hazard multiplier */
const COMPS = {
  power:{label:'Drive mechanism', opts:[
    {k:'a', n:'Spring-driven (mechanical)', d:'Simple and robust; fixed force profile, no electronics.', cost:-3, months:0, hf:1.0, sw:0, chip:0, risk:1.05},
    {k:'b', n:'Motor-assisted (electronic)', d:'Controlled speed and dose feedback; adds software and chip exposure.', cost:10, months:1, hf:0.92, sw:2, chip:2, risk:0.92},
    {k:'c', n:'Gas / pressure-driven', d:'Enables needle-free delivery and high force; pressure-related failure modes.', cost:3, months:0.5, hf:1.0, sw:0, chip:0, risk:1.1}]},
  ui:{label:'User interface', opts:[
    {k:'a', n:'Simple mechanical operation', d:'Push, press or dial: familiar, robust, few failure states.', cost:0, months:0, hf:1.0, sw:0, chip:0, risk:1.0},
    {k:'b', n:'Guided electronic prompts', d:'Display, audio or app guidance: fewer wrong-step errors when well tested; more software and chip exposure.', cost:12, months:1, hf:0.8, sw:3, chip:2, risk:1.0}]},
  safety:{label:'Dose and misuse safeguards', opts:[
    {k:'a', n:'Basic alerts only', d:'Label warnings and a simple dose-complete cue. Meets minimum expectations.', cost:0, months:0, hf:1.0, sw:0, chip:0, risk:1.15},
    {k:'b', n:'Full protective set', d:'Dose-complete indicator, misuse and wrong-drug checks, tamper evidence.', cost:10, months:1, hf:1.0, sw:1, chip:0, risk:0.9},
    {k:'c', n:'Inherent safety (interlocks, lock-outs)', d:'Designs the hazard out: the strongest control in the ISO 14971 hierarchy.', cost:18, months:2, hf:0.95, sw:1, chip:0, risk:0.75}]},
  needle:{label:'Needle safety', opts:[
    {k:'a', n:'None', d:'Cheapest. The patient handles an exposed needle before and after the injection, so needle-stick injury risk is highest.', cost:0, months:0, hf:1.0, sw:0, chip:0, risk:1.2},
    {k:'b', n:'Active (user-activated)', d:'The patient slides a shield or presses a button after the injection. Moderate cost; the protection works only if the patient remembers to activate it.', cost:4, months:0.5, hf:1.1, sw:0, chip:0, risk:0.9},
    {k:'c', n:'Passive (automatic)', d:'The shield or retraction deploys by itself when the injection ends. Highest cost and development effort, and the lowest needle-stick and use-error risk (see ISO 23908 for sharps injury protection).', cost:9, months:1.5, hf:0.9, sw:0, chip:0, risk:0.75}]}
};
const COMP_ORDER = ['power','ui','safety','needle'];

/* ISO 14971-style risk game. each hazard: [name, severity 1-5, design-out, protective measure, information for safety] */
const HAZARDS = {
  vial:[
    ['Dose error when drawing up from the vial', 5, 'Pre-measured single-dose vial (no drawing up)', 'Dose-marked syringe supplied in the kit', 'Step-by-step illustrated guide'],
    ['Air bubble or incomplete dose', 4, 'Low-dead-space syringe', 'Bubble-check window and fill line', 'Bubble-removal instructions'],
    ['Contamination from non-sterile technique at home', 5, 'Sealed single-use vial with no re-entry', 'Swabs and sterile caps in the kit', 'Hand-hygiene and sterile-technique steps'],
    ['Needle-stick injury', 4, 'Retractable-needle syringe', 'Needle shield in the kit', 'Sharps-disposal warning'],
    ['Wrong syringe size or wrong drug', 4, 'Syringe that only fits this vial adapter', 'Color-coded vial label and syringe', 'Label text'],
    ['Vial reuse or storage error', 3, 'Single-dose vial only', 'Discard-after date on the cap', 'Storage instructions']],
  vialonly:[
    ['Dose error: patient uses a syringe with the wrong markings or size', 5, 'Dose volume that matches a common syringe size', 'Dosing chart printed on the vial carton', 'Instructions naming the syringe to buy'],
    ['Air bubble or incomplete dose', 4, 'Low-dead-space syringe recommended', 'Bubble-removal diagram on the carton', 'Bubble-removal instructions'],
    ['Contamination from non-sterile technique at home', 5, 'Sealed single-use vial with no re-entry', 'Alcohol swabs included in the carton', 'Hand-hygiene and sterile-technique steps'],
    ['Needle-stick injury', 4, 'Safety syringe specified in the instructions', 'Sharps container information', 'Sharps-disposal warning'],
    ['Patient cannot get a syringe, or uses an unsuitable one', 4, 'Pharmacy-dispensed syringe packs paired with the vial', 'Syringe specification on the label', 'Where-to-get-a-syringe guide'],
    ['Vial reuse or storage error', 3, 'Single-dose vial only', 'Discard-after date on the cap', 'Storage instructions']],
  autoinjector:[
    ['Needle-stick injury', 4, 'Automatic needle retraction', 'Needle shield with lock-out', 'Sharps-disposal warning'],
    ['Incomplete dose / wet injection', 4, 'Spring force verified with margin', 'Audible and visual end-of-dose click', 'Hold-for-10-seconds label'],
    ['Premature activation', 3, 'Two-stage cap-and-press mechanism', 'Safety interlock', 'Do-not-remove-cap warning'],
    ['Confusion with look-alike pens', 4, 'Distinct shape and color coding', 'Drug-name window', 'Label text'],
    ['Cannot remove cap (reduced dexterity)', 3, 'Large-grip cap', 'Pull-tab assist', 'Illustrated quick-start'],
    ['Drug–container interaction', 4, 'Inert glass syringe', 'Stability monitoring on lots', 'Storage-temperature label']],
  syringe:[
    ['Needle-stick injury', 4, 'Passive safety needle shield', 'Manual shield clip', 'Sharps-disposal warning'],
    ['Wrong dose (air bubble, push stops early)', 4, 'Dose-stop plunger with fixed volume', 'Fill-line and bubble check window', 'Dosing instructions'],
    ['Glass breakage', 3, 'Break-resistant polymer barrel', 'Rigid outer carton', 'Handling warning'],
    ['Drug–container interaction (silicone oil, tungsten)', 4, 'Baked-on or low-silicone barrel', 'Particle testing on every lot', 'Storage label'],
    ['Wrong drug (look-alike syringes)', 4, 'Color-coded plunger and shield', 'Barcode and name on barrel', 'Label text'],
    ['Poor injection technique by a lay user', 3, 'Finger-flange grip that guides angle', 'Training device in the kit', 'Illustrated steps']],
  jet:[
    ['Incomplete penetration / wet injection', 4, 'Calibrated pressure profile', 'Skin-contact sensor before firing', 'Positioning instruction'],
    ['Back-splash cross-contamination', 4, 'Single-use sealed nozzle', 'Contact-lock between patients', 'Cleaning instructions'],
    ['Pressure source fails (spring or gas)', 4, 'Redundant pressure mechanism', 'Pressure self-check', 'Maintenance schedule'],
    ['Viscous drug not delivered fully', 4, 'Nozzle sized for the drug viscosity', 'Delivered-volume check', 'Drug-compatibility table'],
    ['Skin bruising or tissue injury', 3, 'Lower-pressure, wider spray', 'Site-selection guard', 'Injection-site guide'],
    ['Operator error (angle, pressure on skin)', 3, 'Self-aligning nozzle guard', 'Misuse lock-out', 'Training video']]
};
const RISK_LEVELS = {
  design:{n:'Design it out', pts:3, f:0.15, tag:'Inherent safety'},
  protect:{n:'Protective measure', pts:2, f:0.40, tag:'Alarm / guard'},
  info:{n:'Information only', pts:1, f:0.75, tag:'Labeling / training'},
  accept:{n:'Accept', pts:0, f:1.0, tag:'No control'}
};
const RISK_POINTS = 10;

const USABILITY_TASKS = {
  vial:[['Draw up the correct dose from the vial',5,0.16],['Remove air bubbles without losing dose',4,0.14],['Keep the technique sterile and clean the site',4,0.12],['Inject at the correct angle and depth',4,0.12],['Dispose of the syringe and vial safely',4,0.08]],
  vialonly:[['Choose a suitable syringe and needle',4,0.14],['Draw up the correct dose from the vial',5,0.16],['Remove air bubbles without losing dose',4,0.12],['Keep the technique sterile and clean the site',4,0.12],['Inject and dispose of the sharps safely',4,0.10]],
  autoinjector:[['Remove the cap and identify the right drug',4,0.10],['Position at the correct injection site',3,0.12],['Press and hold until the end-of-dose signal',5,0.14],['Dispose of the used pen safely',4,0.08],['Recognize a failed or partial dose',4,0.10]],
  syringe:[['Check the drug name, dose line and expiry',4,0.08],['Remove the air bubble without losing dose',4,0.12],['Inject at the correct angle and depth',4,0.12],['Push the plunger fully and activate the shield',5,0.12],['Dispose of the syringe safely',4,0.06]],
  jet:[['Load the drug ampoule and nozzle correctly',4,0.12],['Place the nozzle square to the skin',4,0.14],['Press with the right force and fire',5,0.12],['Check for a wet injection',4,0.10],['Clean or replace the nozzle between patients',4,0.08]]
};

/* Operating epochs (months after Mar 2020) */
const EPOCHS = [
  {id:'e1', m:5, label:'Summer 2020', date:'Aug 2020',
    ctx:'The first wave has passed in the Northeast but is surging in the South and West. FDA\'s umbrella ventilator EUA (Mar 24, 2020) is five months old; Ford/GE and GM/Ventec are delivering the first of their 50,000- and 30,000-unit orders.',
    cite:'Context: FDA ventilator EUA Mar 24, 2020; Ford/GE Healthcare and GM/Ventec 2020 production.'},
  {id:'e2', m:10, label:'Winter peak', date:'Jan 2021',
    ctx:'US hospitalizations reach 142,246, the peak of the pre-Delta waves. Hospitals and clinics are overwhelmed and trying to send patients home with treatment.',
    cite:'Context: HHS hospitalization data, Jan 2021 peak (index 100).'},
  {id:'e3', m:18, label:'Delta', date:'Sep 2021',
    ctx:'More than 104,000 patients are hospitalized as Delta spreads, and an industry-wide semiconductor shortage is delaying medical electronics.',
    cite:'Context: HHS hospitalization data, Sept 2021 (index ≈ 73).'},
  {id:'e4', m:22, label:'Omicron', date:'Jan 2022',
    ctx:'Omicron sets a new hospitalization record. On Jan 24 FDA limits REGEN-COV and bamlanivimab/etesevimab because they are unlikely to work against Omicron. Your therapy is a different class and still works, but regulators and clinicians are now asking every sponsor about variant-driven dose changes.',
    cite:'Context: FDA mAb authorization limits, Jan 24, 2022; HHS hospitalization data. The variant-driven dose change is a hypothetical for this simulation.'},
  {id:'e5', m:32, label:'Post-market', date:'Nov 2022',
    ctx:'Demand has settled into a lower plateau. Your complaint files hold a year of field data.',
    cite:'Context: FDA post-market surveillance requirements, 21 CFR 803 and 806.'},
  {id:'e6', m:38, label:'PHE ends', date:'May 11, 2023', transition:0,
    ctx:'The COVID-19 public health emergency ends. For products on emergency authority, the stylized transition clock starts today (modeled on FDA\'s device transition plan).',
    cite:'Source: FDA, Transition Plan for Medical Devices That Fall Within Enforcement Policies Issued During the COVID-19 PHE (Mar 27, 2023).'},
  {id:'e7', m:41, label:'Day 90', date:'Aug 9, 2023', transition:90, ctx:'Phase 2 begins.', cite:'Source: FDA transition plan.'},
  {id:'e8', m:44, label:'Day 180', date:'Nov 7, 2023', transition:180, ctx:'Phase 3 begins: emergency authority no longer covers distribution.', cite:'Source: FDA transition plan.'}
];
