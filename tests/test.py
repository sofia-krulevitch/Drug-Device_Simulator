import os, sys, json, random
from playwright.sync_api import sync_playwright
path=''+__import__('pathlib').Path(__file__).resolve().parent.parent.joinpath('index.html').as_uri()+''
errs=[]
def run(modality, strategy, pathway, pred, drug, mfg, comps, dc, hf, riskplan, seed, shots=False, tag=''):
    with sync_playwright() as p:
        b=p.chromium.launch(**({'executable_path':os.environ['CHROME_PATH']} if os.environ.get('CHROME_PATH') else {}), args=['--no-sandbox'])
        pg=b.new_page(viewport={'width':1100,'height':900})
        pg.on('pageerror', lambda e: errs.append(('pageerror',str(e))))
        pg.on('console', lambda m: errs.append(('console',m.text)) if m.type=='error' else None)
        pg.goto(path)
        pg.evaluate("state.seed=%d"%seed)
        pg.evaluate("goPhase(1)")
        pg.evaluate(f"selectModality('{modality}'); selectPathway('{pathway}');")
        if pred: pg.evaluate(f"selectPredicate('{pred}')")
        pg.evaluate(f"selectDrug('{drug}'); selectMfg('{mfg}'); selectStab('{['accel','real6','full'][seed%3]}');")
        if pg.evaluate('state.sel.strategy')!='reuse':
            for c,k in comps.items(): pg.evaluate(f"selectComp('{c}','{k}')")
        pg.evaluate('onSliderChange();')
        for i in range(6): pg.evaluate(f"setRisk({i},'{riskplan[i]}')")
        dis=pg.evaluate("document.getElementById('commit1-btn').disabled")
        if shots: pg.screenshot(path=f'p1{tag}.png', full_page=True)
        assert not dis, 'commit disabled: '+str(pg.evaluate("checklistState()"))
        pg.click('#commit1-btn')
        # phase2: answer messages (first reply), run test, resolve
        for m in ['fda','cmo','cfo','sup']: pg.evaluate(f"answerP2Msg('{m}',0)")
        pg.evaluate("runUsability()")
        # resolve failing
        for _ in range(3):
            st=pg.evaluate("state.test.resolved")
            if st: break
            pg.evaluate("fixTest(state.test.designFixed?'label':'design')" if _<2 else "acceptTest()")
        if not pg.evaluate("state.test.resolved"): pg.evaluate("acceptTest()")
        if shots: pg.screenshot(path=f'p2{tag}.png', full_page=True)
        assert not pg.evaluate("document.getElementById('commit2-btn').disabled")
        pg.click('#commit2-btn')
        if shots: pg.screenshot(path=f'p3launch{tag}.png', full_page=True)
        pg.click('text=Begin operations')
        steps=0
        while True:
            steps+=1
            if steps>40: raise Exception('loop')
            cur=pg.evaluate("state.cur")
            if cur==4: break
            # missed card or epoch
            has_run = pg.query_selector("text=Run this period")
            if has_run:
                # answer msg + decisions
                n=pg.evaluate("state.p3.cur.decs.length")
                if pg.evaluate("!!state.p3.cur.msg"): pg.evaluate("answerEpochMsg(%d)"%random.randint(0,1))
                for d in range(n):
                    no=pg.evaluate("state.p3.cur.decs[%d].opts.length"%d)
                    pg.evaluate("answerEpochDec(%d,%d)"%(d,random.randrange(no)))
                pg.click('text=Run this period')
                if shots and steps==2: pg.screenshot(path=f'p3epoch{tag}.png', full_page=True)
                nxt = pg.query_selector("text=Next period") or pg.query_selector("text=See the debrief")
                nxt.click()
            else:
                c = pg.query_selector("text=Continue →")
                if c: c.click()
                else:
                    raise Exception('stuck: '+pg.inner_text('#p3-body')[:300])
        gp=pg.evaluate("state.gpa"); sc=pg.evaluate("state.scores"); lm=pg.evaluate("state.p3.launchM")
        if shots: pg.screenshot(path=f'p4{tag}.png', full_page=True)
        pg.evaluate("showData()")
        if shots: pg.screenshot(path=f'data{tag}.png', full_page=True)
        b.close()
        return gp, {k:round(v) for k,v in sc.items()}, round(lm,1)

random.seed(3)
C1={'power':'b','ui':'a','safety':'b','needle':'c'}
tests=[
 ('vial','x','eua',None,'asis','cmo',{},12,6,['design','protect','protect','info','info','info'],11),
 ('syringe','x','eua',None,'study','cmo',C1,12,6,['design','design','protect','info','accept','info'],12),
 ('autoinjector','x','blaPriority',None,'study','newline',C1,12,8,['design','protect','protect','info','info','info'],13),
 ('jet','x','blaStandard',None,'reform','newline',C1,14,10,['design','design','design','info','accept','accept'],14),
 ('vial','x','blaPriority',None,'asis','retrofit',C1,6,3,['info','info','info','info','info','info'],15),
 ('jet','x','eua',None,'study','cmo',C1,12,6,['protect']*5+['accept'],16),
 ('autoinjector','x','eua',None,'study','cmo',C1,12,6,['design','design','protect','info','accept','info'],17),
 ('syringe','x','blaStandard',None,'study','cmo',C1,12,6,['protect']*5+['accept'],18),
 ('vialonly','x','eua',None,'asis','cmo',{},12,6,['design','protect','protect','info','info','info'],19),
 ('vialonly','x','blaPriority',None,'study','cmo',C1,12,6,['design','protect','protect','info','info','info'],20),
]
for t in tests:
    try:
        r=run(*t, shots=(t is tests[2]), tag='_a' if t is tests[2] else '')
        print(t[0],t[1],t[2],'->',r)
    except Exception as e:
        print('FAIL',t[:3],e)
print('ERRORS',errs[:10])
