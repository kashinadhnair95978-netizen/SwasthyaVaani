# SwasthyaVaani

### Voice-Directed Multimodal Pediatric Triage Terminal for Rural Bharat

[![Repository](https://img.shields.io/badge/GitHub-SwasthyaVaani-181717?logo=github&logoColor=white)](https://github.com/kashinadhnair95978-netizen/SwasthyaVaani)
[![Python](https://img.shields.io/badge/Python-3.10%2B-3776AB?logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.110%2B-009485?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![Three.js](https://img.shields.io/badge/Three.js-Interactive_3D-000000?logo=three.js&logoColor=white)](https://threejs.org/)
[![FHIR](https://img.shields.io/badge/HL7-FHIR_R4-EE7000)](https://www.hl7.org/fhir/)
[![Secrets](https://img.shields.io/badge/Configuration-Zero_Secrets_Required-brightgreen)](#quick-start)
[![Docker](https://img.shields.io/badge/Docker-One_Command_Start-2496ED?logo=docker&logoColor=white)](#docker)

Built for the **Scaler × Wispr Flow Hackathon 2026 (Round 2)**.

> SwasthyaVaani is a demonstration-grade clinical decision-support terminal that helps frontline health workers capture spoken pediatric symptoms, guide visual examinations, apply WHO/ICMR IMNCI triage rules, and generate ABDM-aligned FHIR R4 records — without requiring API keys or external services.

---

## Table of Contents

- [Why SwasthyaVaani](#why-swasthyavaani)
- [Product Highlights](#product-highlights)
- [System Architecture](#system-architecture)
- [Technology Stack](#technology-stack)
- [Repository Layout](#repository-layout)
- [Quick Start](#quick-start)
- [Using the Interactive Demo](#using-the-interactive-demo)
- [API Reference](#api-reference)
- [Frontend Experience](#frontend-experience)
- [Safety and Data Handling](#safety-and-data-handling)
- [Deployment](#deployment)
- [Testing](#testing)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [Team](#team)
- [License](#license)

---

## Why SwasthyaVaani

In rural India, ASHA workers and Auxiliary Nurse Midwives (ANMs) frequently assess children in homes or sub-centres without on-site pediatric specialists. Typing clinical observations into complex forms while examining a child is slow, error-prone, and disruptive.

SwasthyaVaani turns that workflow into a hands-free, voice-directed session:

1. **Speak** — the worker narrates symptoms in Hindi, Hinglish, or a regional dialect.
2. **Listen** — the agent extracts structured clinical entities and removes hesitation fillers.
3. **Scan** — spoken guidance tells the worker which site to examine: conjunctiva, MUAC tape, or rapid diagnostic test.
4. **Triage** — vision biomarkers and spoken history are fused into a RED / YELLOW / GREEN category using IMNCI logic.
5. **Dispatch** — the terminal produces emergency actions, referral guidance, and a FHIR R4 document bundle.

The included experience is fully self-contained and designed for judges, reviewers, and maintainers to run immediately.

---

## Product Highlights

| Capability | What it does |
| --- | --- |
| Voice-first intake | Parses colloquial clinical narratives into age, fever duration, feeding status, edema, danger signs, and recommended scans. |
| Guided examination | Suggests the next optical scan based on extracted symptoms, including eyelid pallor and MUAC checks. |
| Vision analysis | Provides conjunctival pallor, MUAC zone, and RDT band analysis endpoints with annotated image output. |
| IMNCI triage | Evaluates danger signs and nutrition indicators into `RED_URGENT`, `YELLOW_PRIORITY`, or `GREEN_ROUTINE`. |
| ABDM FHIR R4 | Generates a structured document bundle with Patient, Practitioner, Observation, and DiagnosticReport resources. |
| Practitioner gate | Simulates ABDM HPR / government ID verification with three sample credentials. |
| 3D clinical terminal | Three.js hero scene with device model, probe beam, scan rings, waveform, depth lighting, and pointer parallax. |
| Individual traffic-light hovers | Red, yellow, and green controls activate only on direct hover; parent-header hover never activates them. |
| Accessibility | Reduced-motion support, keyboard-friendly controls, touch fallback, and semantic labeling where needed. |
| Zero secrets | No API keys, tokens, or `.env` files are required for the demo. |

---

## System Architecture

```text
        Frontline Health Worker (ASHA / ANM)
                    │
                    │  Spoken symptoms in Hindi / Hinglish / dialect
                    ▼
┌──────────────────────────────────────────────────────────────────┐
│                    SwasthyaVaani Web Terminal                    │
│                                                                  │
│   ┌────────────────────────┐        ┌────────────────────────┐   │
│   │   Voice Intake UI      │        │   Computer Vision UI   │   │
│   │   • Live mic capture   │        │   • Live camera input  │   │
│   │   • Transcript review  │        │   • Upload / base64    │   │
│   └───────────┬────────────┘        └───────────┬────────────┘   │
│               │                                 │                │
│               ▼                                 ▼                │
│        POST /api/voice/process          POST /api/vision/scan     │
└───────────────┬─────────────────────────────────┬────────────────┘
                │                                 │
                ▼                                 ▼
┌──────────────────────────────────────────────────────────────────┐
│                     FastAPI Clinical Engine                      │
│                                                                  │
│   VoiceAgent  ──►  VisionDiagnosticEngine  ──►  IMNCI Triage      │
│        │                   │                        │            │
│        └───────────────────┴────────────────────────┘            │
│                            │                                     │
│                            ▼                                     │
│                   ABDMFHIRGenerator                               │
└────────────────────────────┬─────────────────────────────────────┘
                             │
                             ▼
              Triage decision + FHIR R4 document bundle
```

---

## Technology Stack

| Layer | Technology | Purpose |
| --- | --- | --- |
| Frontend | Semantic HTML, modern CSS, vanilla JavaScript | Responsive terminal UI, reveal animations, forms, and state handling. |
| 3D scene | Three.js | Interactive clinical device visualizer, probe beam, scan rings, waveform, and lighting. |
| Icons | Custom Lucide-style SVG module | Lightweight vector icon system without an external icon runtime. |
| Backend | FastAPI, Pydantic | Typed request models, REST endpoints, CORS, validation, and Swagger docs. |
| Vision | Pillow, NumPy | Deterministic optical analysis for demo images and annotated previews. |
| Clinical logic | Custom IMNCI engine | WHO/ICMR-aligned pediatric danger-sign and nutrition triage rules. |
| Interoperability | HL7 FHIR R4 | ABDM-aligned document bundle generation. |
| Packaging | Docker, Docker Compose | Reproducible one-command local deployment. |
| Static delivery | `/static`, `/docs`, `/web` | Backend-served app, GitHub Pages mirror, and editable source tree. |

---

## Repository Layout

```text
SwasthyaVaani/
├── backend/                  # FastAPI app and clinical engines
│   ├── main.py               # REST API, health checks, static site mounting
│   ├── voice_agent.py        # Spoken clinical entity extraction
│   ├── vision_engine.py      # Conjunctiva, MUAC, and RDT analysis
│   ├── triage_engine.py      # IMNCI triage models and rules
│   └── abdm_fhir.py          # FHIR R4 document bundle generator
│
├── web/                      # Editable frontend source
│   ├── index.html            # Landing page and terminal markup
│   ├── styles.css            # Design system, responsive rules, animations
│   ├── app.js                # Terminal interactions, scenarios, FHIR preview
│   ├── icons.js              # SVG icon factories
│   ├── practitioner_scanner.js
│   ├── three_visualizer.js   # Three.js clinical terminal scene
│   └── brand/                # Monochrome and original brand assets
│
├── static/                   # Backend-served mirror of web/
├── docs/                     # GitHub Pages mirror of web/
├── brand/                    # Workspace-level brand assets
│
├── Dockerfile
├── docker-compose.yml
├── requirements.txt
├── test_app.py               # Core module verification script
├── DEMO_VIDEO_SCRIPT.md
├── generate_pitch_deck.py
├── SwasthyaVaani_Pitch_Deck.pdf
└── README.md
```

> `web/`, `static/`, and `docs/` are intentionally kept byte-identical for the frontend files that are served or deployed. When editing UI code, update `web/` first and mirror the changed files to the other two directories.

---

## Quick Start

### Docker

```bash
git clone https://github.com/kashinadhnair95978-netizen/SwasthyaVaani.git
cd SwasthyaVaani
docker compose up --build
```

Open:

- Terminal UI — <http://localhost:8000>
- API docs — <http://localhost:8000/docs>
- Health check — <http://localhost:8000/health>

### Local Python

Requires Python 3.10 or newer.

```bash
git clone https://github.com/kashinadhnair95978-netizen/SwasthyaVaani.git
cd SwasthyaVaani

python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate

pip install -r requirements.txt
python -m uvicorn backend.main:app --host 0.0.0.0 --port 8000
```

Then visit <http://localhost:8000>.

### Static-only Preview

The complete interactive static site also lives in `docs/`. It is suitable for GitHub Pages and can be served by any static web server:

```bash
cd docs
python -m http.server 8080
```

Open <http://localhost:8080>.

> The static preview exercises the frontend experience. Backend-backed endpoints require the FastAPI server described above.

---

## Using the Interactive Demo

### 1. Unlock the practitioner gate

The lower terminal is protected by a simulated credential check. Choose any of these sample IDs from the gate:

| Sample profile | Role | Registry ID | Authority |
| --- | --- | --- | --- |
| ASHA — Varanasi | ASHA | `ASHA-UP-VNS-042` | National Health Mission, Govt. of Uttar Pradesh |
| ANM — Dahod | ANM | `ANM-GJ-DHD-088` | Gujarat Nursing Council / Health & Family Welfare Dept. |
| Doctor — Pediatric | Medical Officer | `NMC-2017-84920` | National Medical Commission (NMC India) |

These are demonstration identities only. No real credential verification or external registry lookup is performed.

### 2. Explore the terminal

1. **3D clinical showcase** — Move the pointer over the hero device to rotate it gently; the scene returns smoothly on leave. Reduced-motion preferences are respected.
2. **Window controls** — The hero title bar and lower terminal header each include red, yellow, and green macOS-style dots. Hover a dot directly to reveal its color. Hovering the header text or empty space does not activate any dot.
3. **Scenario selector** — Pick one of four pre-calibrated Indian pediatric cases.
4. **Voice input** — Use the microphone or paste a transcript to extract structured symptoms.
5. **Vision guidance** — Follow the suggested conjunctiva, MUAC, or RDT scan. Use a test image if no camera is available.
6. **Triage output** — Review category, risk score, immediate actions, and spoken guidance.
7. **FHIR preview** — Inspect and copy the generated HL7 FHIR R4 document bundle.

### 3. Preloaded clinical scenarios

| Case | Presentation | Expected triage |
| --- | --- | --- |
| Case 1 | 14-month-old with severe acute malnutrition, severe anemia, pedal edema, and red-zone MUAC | `RED_URGENT` |
| Case 2 | 22-month-old with moderate malnutrition and acute diarrhea, yellow-zone MUAC | `YELLOW_PRIORITY` |
| Case 3 | 36-month-old with fever and positive falciparum malaria RDT | `RED_URGENT` |
| Case 4 | 8-month-old with mild cough and cold, green-zone MUAC | `GREEN_ROUTINE` |

---

## API Reference

All endpoints are available at the base URL `http://localhost:8000`.

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/health` | Lightweight health alias. |
| `GET` | `/api/health` | Detailed health and mode metadata. |
| `POST` | `/api/voice/process` | Extract structured clinical entities from a transcript. |
| `POST` | `/api/vision/scan` | Analyze `conjunctiva`, `muac`, or `rdt` from an upload or base64 image. |
| `POST` | `/api/triage/evaluate` | Fuse symptoms and biomarkers into triage plus FHIR bundle. |
| `GET` | `/api/scenarios` | List the four demonstration cases. |
| `GET` | `/docs` | Interactive FastAPI / OpenAPI documentation. |

### Example: health check

```bash
curl http://localhost:8000/api/health
```

### Example: voice intake

```bash
curl -X POST http://localhost:8000/api/voice/process \
  -H "Content-Type: application/json" \
  -d '{
    "transcript": "Um, bacche ki umar 14 mahine hai, teen din se tez bukhar hai, doodh nahi pee rahi, aur dono pairo mein soojan dikh rahi hai.",
    "language": "hi",
    "worker_id": "ASHA-KN-4081"
  }'
```

### Example: vision scan

```bash
curl -X POST http://localhost:8000/api/vision/scan \
  -F "scan_type=conjunctiva" \
  -F "file=@sample-eye.jpg"
```

### Example: full triage

```bash
curl -X POST http://localhost:8000/api/triage/evaluate \
  -H "Content-Type: application/json" \
  -d '{
    "patient_name": "Gauri Sharma",
    "guardian_name": "Radha Sharma",
    "panchayat_name": "Kolar Gram Panchayat",
    "worker_id": "ASHA-KN-4081",
    "symptoms": {
      "age_months": 14,
      "fever_days": 3,
      "unable_to_drink": true,
      "bilateral_pedal_edema": true
    },
    "vision": {
      "conjunctiva_scanned": true,
      "conjunctiva_pallor": "severe",
      "muac_scanned": true,
      "muac_mm": 110.0,
      "muac_zone": "red"
    }
  }'
```

---

## Frontend Experience

The presentation layer was designed as a calm, premium clinical instrument rather than a colorful generic dashboard.

- **Monochrome system** — Black, charcoal, grey, and off-white dominate the UI. Color is reserved for the macOS-style dot controls and clinical status semantics.
- **Interactive 3D hero** — A composed Three.js scene renders the terminal device, ophthalmic probe, travelling beam markers, dual response rings, rotating sweep, flowing waveform, HUD bars, status LEDs, grid floor, soft shadow, and layered lighting.
- **Pointer parallax** — Mouse movement rotates and shifts the scene with eased interpolation; leaving the area returns it smoothly to its resting composition.
- **Touch fallback** — Pointer input is supported on touch devices without blocking vertical scrolling.
- **Reduced motion** — When `prefers-reduced-motion: reduce` is set, the scene holds a deliberate static state and CSS animations are neutralized.
- **Precise hover semantics** — Each traffic-light dot owns its own `:hover` state; there is no parent group-hover behavior.
- **Responsive composition** — On phones, the status rail compacts into a small dot column so the title bar, caption, and projected device never overlap.

---

## Safety and Data Handling

This repository is a **hackathon demonstration and design prototype**. It is not a certified medical device.

- Triage results are rule-based simulations for demonstration, not clinical advice.
- Sample credentials, patient names, and case details are fictional.
- No data is sent to third-party services, and no secret keys are required.
- The practitioner gate uses `localStorage` only to simulate a session; it does not authenticate users.
- Do not use this code to make real clinical decisions without clinical validation, regulatory approval, security review, and appropriate data governance.

---

## Deployment

### GitHub Pages

The `docs/` directory is the GitHub Pages source.

1. In the repository settings, open **Pages**.
2. Set **Source** to **Deploy from a branch**.
3. Select `main` and the `/docs` folder.
4. Save. The site will be available at:

   <https://kashinadhnair95978-netizen.github.io/SwasthyaVaani/>

### Docker Host

Build and run the image directly:

```bash
docker build -t swasthyavaani:latest .
docker run --rm -p 8000:8000 swasthyavaani:latest
```

### FastAPI Static Mount

The backend serves `static/index.html` at `/` and mounts the remaining static assets at the root, so relative asset paths work when the app is opened at `http://localhost:8000/`.

---

## Testing

Run the core module verification script:

```bash
python test_app.py
```

It checks:

- Voice entity extraction
- IMNCI RED and GREEN triage paths
- Computer vision analysis output shape
- FHIR R4 bundle generation

For frontend syntax checks:

```bash
node --check web/app.js
node --check web/icons.js
node --check web/practitioner_scanner.js
node --check web/three_visualizer.js
```

Recommended manual checks before publishing a UI change:

1. Verify red, yellow, and green dots individually in both title bars.
2. Hover header text and empty header space; all dots should remain grey.
3. Confirm reduced-motion behavior.
4. Check desktop, tablet, and phone widths for overlap or horizontal overflow.
5. Mirror changed frontend files from `web/` to `static/` and `docs/`.

---

## Roadmap

- Replace simulated credential checks with a real ABDM HPR integration.
- Add production-grade authentication, authorization, audit logs, and consent capture.
- Expand dialect coverage and on-device speech recognition.
- Validate vision models against clinically annotated datasets.
- Add offline-first storage for low-connectivity field use.
- Externalize triage rules into versioned, reviewable clinical policy files.
- Add automated accessibility and visual regression checks to CI.

---

## Contributing

1. Fork the repository and create a focused feature branch.
2. Keep changes scoped; update `web/` first when touching frontend code.
3. Mirror changed frontend files to `static/` and `docs/` byte-for-byte.
4. Add or update tests where appropriate.
5. Open a pull request describing the change, verification steps, and any clinical-safety implications.

Please do not add real patient data, credentials, or API secrets to the repository.

---

## Team

- **Sidharth Unni** — Co-Founder
- **Karthikeya Chowdary Mannam** — Co-Founder
- **Kashinadh Nair** — Co-Founder

---

## License

No license file is currently included in this repository. Add an appropriate license before redistributing or using this project outside the hackathon context.
