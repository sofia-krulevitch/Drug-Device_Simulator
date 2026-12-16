<div align="center">

# 💉 Drug-Device Combination Product Regulatory Simulator

### *Engineering decision making, calibrated to real FDA data*

**An interactive browser simulation where you lead CMC for a home-use COVID-19 antibody therapy.**

![Type](https://img.shields.io/badge/type-interactive%20simulation-blue)
![Stack](https://img.shields.io/badge/stack-HTML%20%2B%20JS-orange)
![Dependencies](https://img.shields.io/badge/dependencies-none-brightgreen)
![Domain](https://img.shields.io/badge/domain-regulatory%20affairs-purple)

</div>

---

## 📖 Overview

You are the **Chemistry, Manufacturing, and Controls (CMC) Leader** at a company that has just announced a revolutionary home-use COVID-19 monoclonal antibody therapy (March 2020). You decide **how the drug reaches patients**, steer it through **FDA's BLA and combination-product requirements**, and then run it through the real waves of the pandemic.

The game ends with a **six-dimension scorecard**, a **GPA**, and a **certificate**.

> **The central tradeoff:** the easier a presentation is for a patient to use, the **longer and costlier** it is to develop and clear with FDA. Faster, cheaper options ask more of the patient, so fewer patients can use them and use-error risk is higher.

## 🎓 Origin

Built through the **ASU Principled Engineering Fellowship**, in which students create **engineering decision-making simulations** focused on **real-world applicability** and **thoughtful engineering design**.

## 🚀 Quick Start

**Just open [`index.html`](index.html) in any modern browser.**

It is one self-contained file: **no server, no install, no dependencies.**

> 💡 **Share it with a class:** turn on GitHub Pages (**Settings → Pages → Deploy from a branch → `main` / root**) and the simulator will be playable at `https://<your-username>.github.io/Drug-Device_Simulator/`.

## 🧭 The Four Phases

| Phase | Name | What you do |
|:-----:|------|-------------|
| **I** | **Design** | Choose a delivery presentation, regulatory pathway, device features, drug-device compatibility plan, stability program, manufacturing route, and risk analysis (ISO 14971) |
| **II** | **Build & Test** | Run a summative usability test (FDA human-factors style, n = 15), answer stakeholders, make pivots, and go through FDA review |
| **III** | **Operations** | Manage launch across **8 calendar periods (Aug 2020 to Nov 2023)** driven by US hospitalization data: events, recalls, adverse events, and the transition deadline |
| **IV** | **Debrief** | Review your scorecard, compare with real-world cases, and download your certificate |

A **"My decisions"** panel on the right keeps a running record of your choices and what carries forward.

## 🧪 What You Decide

**Delivery presentations**
- 💊 Vial + syringe kit *(co-packaged combination product)*
- 🧴 Vial only *(patient sources their own syringe)*
- 💉 Prefilled syringe *(single-entity combination product)*
- 🖊️ Autoinjector *(single-entity combination product)*
- ⚡ Needle-free injector *(carries an **unknown technology-risk delay**)*

**Regulatory pathways**
- **EUA**: fastest, temporary authorization
- **BLA priority review**: 6-month goal
- **BLA standard review**: 10-month goal

**Device features:** drive mechanism, user interface, dose and misuse safeguards, and needle safety (none, active, or passive).

**Also:** stability testing in the device (accelerated, real-time 6-month, or full 24-month), and manufacturing route (retrofit, new line, or CMO).

## 📊 Real Data

Every number is tagged on the in-app **"Data & sources"** page as one of:

| Tag | Meaning |
|:---:|---------|
| **A** · Anchored | A published figure |
| **D** · Derived | Calculated from published figures |
| **S** · Assumption | A modeling choice |

**Examples of anchored data**

- **FY2026 PDUFA application fee** (clinical data required): **$4,682,003**
- **PDUFA review goals:** **10 months** (standard) or **6 months** (priority), after the 60-day filing date
- **EUA timing:** Lilly and Regeneron requested EUAs on **Oct 7, 2020**; authorized **Nov 9** and **Nov 21, 2020**
- **Actemra:** EUA **June 24, 2021**; supplemental BLA approved **Dec 21, 2022**
- **Device development cost scale:** Makower et al., 2010
- Class I share of recalls, US hospitalization index, and more

Most event probabilities (for example, the extra chance of an FDA information request for a combination product) are **assumptions** and are labeled that way. Random events use one seeded generator (mulberry32) started from the clock, so **every run differs**.

## 🛠️ Development

```bash
python3 build.py                          # rebuild index.html from src/
pip install playwright && playwright install chromium
python3 tests/test.py                     # plays through 10 paths
                                          # set CHROME_PATH to use your own Chrome
```

<details>
<summary><b>📁 Project layout</b></summary>

| File | Purpose |
|------|---------|
| `index.html` | The built, self-contained simulator |
| `src/js1.js` | Calibration and data tables |
| `src/js2.js` | Phases I and II, and charts |
| `src/js3.js` | Phases III and IV, and the data page |
| `src/log.js` | "My decisions" side panel |
| `src/body.html` | Page skeleton |
| `src/base.css`, `src/extra.css` | Styles |
| `src/icons.js` | Device illustrations |
| `build.py` | Concatenates `src/` into `index.html` |
| `tests/test.py` | Ten automated playthrough paths |

</details>

---

<div align="center">

*Educational simulation. Not regulatory advice.*

</div>
