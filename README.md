# Drug-Device Combination Product Regulatory Simulator

An interactive training simulation. You are the Chemistry, Manufacturing, and Controls (CMC) leader at a company whose home-use COVID-19 antibody therapy has just been announced (March 2020). You decide how the drug is delivered, steer it through FDA's BLA and combination-product requirements, and then run it through the real waves of the pandemic. It ends with a six-dimension scorecard, a GPA and a certificate.

**Run it:** open `index.html` in any browser. It is one self-contained file with no server and no dependencies.

## The four phases

1. **Design.** Choose a delivery presentation (vial + syringe kit, vial only, prefilled syringe, autoinjector, needle-free injector), a regulatory pathway (EUA, BLA priority review, BLA standard review), device features (drive mechanism, user interface, dose safeguards, needle safety), a drug-device compatibility plan, a stability program, a manufacturing route, and a risk analysis (ISO 14971 control hierarchy).
2. **Build and test.** A summative usability test (FDA human-factors style, n = 15), stakeholder messages, pivots, and the FDA review, which includes information requests, stability findings and, for the needle-free injector, an unknown technology-risk delay.
3. **Operations.** Eight calendar periods (Aug 2020 to Nov 2023) driven by US hospitalization data, with events, recalls, adverse events and the transition deadline.
4. **Debrief.** Scores, real-world comparison cases and a downloadable certificate.

A "My decisions" panel on the right keeps a running record of your choices and what carries forward.

## The central tradeoff

The easier a presentation is for a patient to use, the longer and costlier it is to develop and clear with FDA. Faster, cheaper options ask more of the patient, so fewer patients can use them and use-error risk is higher.

## Data

Numbers are calibrated to real data where possible. Each is tagged **anchored** (a published figure), **derived** (calculated from published figures) or **assumption** (a modeling choice). The full table, with sources, is on the in-app "Data and sources" page. Examples:
- FY2026 PDUFA application fee requiring clinical data: $4,682,003
- PDUFA review goals: 10 months (standard) or 6 months (priority) after the 60-day filing date
- EUA timing: Lilly and Regeneron requested EUAs on Oct 7, 2020; authorized Nov 9 and Nov 21, 2020
- Actemra: EUA June 24, 2021; supplemental BLA approved Dec 21, 2022
- Device development cost scale: Makower et al. 2010
- Class I share of recalls, US hospitalization index, and others on the sources page

Most event probabilities (for example the extra chance of an FDA information request for a combination product) are assumptions and are tagged that way. Random events use one seeded generator (mulberry32) started from the clock, so each run differs.

## Develop

```
python3 build.py          # rebuilds index.html from src/
pip install playwright && playwright install chromium
python3 tests/test.py     # plays through ten paths; set CHROME_PATH to use your own Chrome
```

Layout: `src/js1.js` calibration and data tables, `src/js2.js` Phases I and II and charts, `src/js3.js` Phases III and IV and the data page, `src/log.js` the decisions panel, `src/body.html` page skeleton, `src/base.css` and `src/extra.css` styles, `src/icons.js` device illustrations.

Educational simulation. Not regulatory advice.
