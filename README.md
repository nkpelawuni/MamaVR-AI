# MamaVR AI — MVP

A web-based prototype of **MamaVR AI**: an offline antenatal risk-assessment
tool with personalized VR education, designed for Android phones and Google
Cardboard-style viewers.

It demonstrates the complete workflow:

**Home → provider enters routine antenatal data → transparent rule-based risk
engine (Low / Moderate / High) → confidence + recommended action → personalized
VR educational scene → back to the summary.**

> ⚠️ Educational prototype only — not a medical device and not a substitute
> for clinical judgement.

---

## Quick start

No build step, no backend, no internet required at runtime.

**Option A — open directly (fully offline):**
1. Copy this repository to the phone (or open on any computer).
2. Open `index.html` in Chrome/Firefox.

**Option B — local server (recommended for WebXR/Cardboard mode):**
```bash
python3 -m http.server 8080
# then browse to http://localhost:8080
```
Browsers only expose the immersive WebXR "Cardboard" button on secure
contexts (`https://` or `http://localhost`), so use Option B (or any HTTPS
host) when you want the split-screen stereo view. The 360° "magic window"
mode (drag/tilt to look around) works either way.

### Using Google Cardboard
1. Complete an assessment and tap **Start VR Experience**.
2. Tap the VR-goggles icon in the bottom-right corner of the scene.
3. Insert the phone into the Cardboard viewer.
4. **Gaze** at a button for ~1 second to activate it (the ring cursor
   shrinks while it "fuses") — no controller needed.

---

## Folder structure

```
mamavr-ai/
├── index.html            # Main app: home, data entry, results, records, about
├── vr.html               # A-Frame VR page (camera rig + gaze cursor)
├── README.md
├── css/
│   └── styles.css        # Mobile-first UI, large touch targets
├── js/
│   ├── riskEngine.js     # ★ Explainable rule-based risk engine (WHO/GHS logic)
│   ├── storage.js        # LocalStorage persistence (swappable for a backend)
│   ├── components.js     # Reusable UI components (badges, cards, buttons)
│   ├── app.js            # Screen navigation, form handling, results
│   ├── vr-scenes.js      # Data-only VR scenario definitions (3 scenes)
│   └── vr.js             # Builds the A-Frame scene from a definition
├── data/
│   └── samplePatients.js # Sample dataset (one case per risk level/scenario)
└── vendor/
    └── aframe.min.js     # A-Frame 1.5.0, vendored for offline use
```

All scripts are plain browser globals under the `window.MamaVR` namespace —
no bundler and no ES-module CORS issues on `file://`.

---

## The risk engine (explainable by design)

`js/riskEngine.js` implements a **transparent rule-based engine** — not fake
machine learning. It encodes WHO / Ghana Health Service danger-sign logic as
a list of named rules, each with:

| Field | Purpose |
|---|---|
| `label` | Short name shown in the UI |
| `explanation` | Why the sign matters (shown to the provider) |
| `weight` | Contribution to the risk score |
| `critical` | If `true`, triggering it forces **High** risk |
| `scenario` | Which VR scene the sign maps to |
| `test(data)` | Predicate over the patient record |

**Classification:** any critical rule → **High**; otherwise score ≥ 9 →
**High**, score ≥ 4 → **Moderate**, else **Low**.

**Confidence** is honest, not decorative: it starts from how complete the
record is (50–80%) plus a small bonus for agreement between triggered rules,
capped at 95% — the engine never claims certainty.

**Explainability:** the result screen lists every rule that fired, its
weight, and its clinical explanation. The "How the AI works" screen renders
the full rule table straight from the engine, so the UI can never drift from
the actual logic.

### Critical danger signs (auto-High)
- Convulsions / fits (eclampsia)
- Heavy vaginal bleeding
- BP ≥ 160/110 mmHg
- No fetal movement (≥ 24 weeks)
- Raised BP + severe headache or blurred vision (pre-eclampsia pattern)

### Warning signs (weighted)
Raised BP (≥ 140/90), severe headache, blurred vision, face/hand swelling,
spotting, reduced fetal movement (≥ 28 wks), fever, severe abdominal pain,
age < 18 or ≥ 35, pregnancy ≥ 41 weeks, previous complications.

---

## VR module

Three A-Frame scenarios in `js/vr-scenes.js` (data) + `js/vr.js` (builder):

1. **Healthy Pregnancy Journey** — garden environment; ANC visits,
   nutrition, fetal movement, danger-sign awareness.
2. **Pre-eclampsia Warning Signs** — clinic environment; headache, vision
   changes, swelling, when to act.
3. **Postpartum Haemorrhage Awareness** — clinic environment; recognising
   excessive bleeding, facility delivery, the first 24 hours, transport plan.

The scene is **picked automatically**: the engine tallies triggered-rule
weights per scenario category and launches the dominant one (Low risk →
healthy scene). Each step shows large panel text, an optional pulsing visual
cue, and voice narration via the Web Speech API (text always mirrors the
audio, so sound is optional). Buttons are gaze-fuse activated for Cardboard.

Adding a scenario = adding one entry to `vr-scenes.js`; no builder changes.

---

## Sample dataset

`data/samplePatients.js` bundles four cases — healthy (Low), pre-eclampsia
pattern (High), heavy bleeding (High → PPH scene), and mixed warnings
(Moderate). On the data-entry screen, tap **Load sample patient** repeatedly
to cycle through them.

---

## Offline & future backend

- **Storage:** assessments persist in LocalStorage (`js/storage.js`). The
  wrapper is shaped like an async datastore so IndexedDB or a REST backend
  can replace it without touching UI code.
- **No CDN dependencies:** A-Frame is vendored in `vendor/`; fonts and icons
  are system/emoji.
- **Backend later:** point `storage.js` at an API, keep everything else.
