# SwasthyaVaani (स्वास्थ्यवाणी)
### India's First Voice-Directed Multimodal Pediatric Triage Terminal for Rural Bharat
*Built for the Scaler × Wispr Flow Hackathon 2026 (Round 2)*

[![Live Web Terminal](https://img.shields.io/badge/Live_Demo-sidharthunni.github.io%2Fswasthyavaani-success.svg)](https://sidharthunni.github.io/swasthyavaani/)
[![Zero Secret Keys](https://img.shields.io/badge/Zero_Secret_Keys-Ready_Out_of_Box-brightgreen.svg)](#quick-start)
[![Docker Ready](https://img.shields.io/badge/Docker-One_Command_Start-blue.svg)](#docker-quickstart)
[![Standards Compliant](https://img.shields.io/badge/ABDM-FHIR_R4_Compliant-orange.svg)](#ayushman-bharat-abdm-compliance)

---

### 🌐 Live Interactive Terminal
Experience the live web app in your browser (no installation required):  
👉 **[https://sidharthunni.github.io/swasthyavaani/](https://sidharthunni.github.io/swasthyavaani/)**

---

## 📌 Executive Summary
In rural India, millions of children suffer from undiagnosed **Severe Acute Malnutrition (SAM)**, **acute anemia**, and **respiratory infections** because primary health sub-centres lack on-site pediatric specialists. Frontline Auxiliary Nurse Midwives (ANMs) and ASHA workers visiting rural homes cannot type clinical data into complex smartphone forms while physically examining crying infants. Visual misinterpretation in dim village huts leads to fatal referral delays.

**SwasthyaVaani** is an interactive, voice-directed diagnostic terminal designed for rural health workers. It combines **Wispr Flow's conversational voice intelligence** with **real-time Computer Vision (CV)**:
1. **Spoken Clinical Intake (Wispr Flow):** Health workers narrate symptoms in colloquial regional dialects (Hindi, Tamil, Marathi, Bengali, Hinglish). Wispr Flow strips ambient clinic noise and hesitation fillers to extract clinical parameters hands-free.
2. **Active Voice-Directed Examination:** The AI clinical agent cross-references WHO/ICMR IMNCI protocols and actively instructs the worker *which body part to scan* via spoken guidance (*"Suspected severe malnutrition: please scan the inner lower eyelid and mid-upper arm"*).
3. **Computer Vision Scanning:** The worker points a CDSCO-certified digital medical probe or device camera at the instructed site. The CV pipeline segments conjunctival pallor (erythema index), reads MUAC arm tapes (red/yellow/green zones), or inspects Rapid Diagnostic Test (RDT) strips (Malaria/Dengue).
4. **Multimodal Protocol Triage & ABDM Dispatch:** Fuses visual biomarkers with spoken history, determines the triage category (**RED URGENT**, **YELLOW PRIORITY**, **GREEN ROUTINE**), dictates immediate emergency protocols, and auto-generates an **Ayushman Bharat Digital Mission (ABDM)** compliant FHIR R4 electronic health record.

---

## 🚀 Quick Start (Zero Secret Keys Required)

SwasthyaVaani starts cleanly out of the box without requiring any API keys. It includes live microphone recording, live camera stream support, and authentic Indian clinical scenarios for judges to evaluate immediately.

### Option A: Docker (Recommended)
```bash
# Clone the repository
git clone https://github.com/sidharthunni/swasthyavaani.git
cd swasthyavaani

# Start with one command
docker compose up --build
```
Open **`http://localhost:8000`** in your browser.

### Option B: Local Python Setup
```bash
# Install dependencies
pip install -r requirements.txt

# Start the application
python3 -m uvicorn backend.main:app --host 0.0.0.0 --port 8000
```
Open **`http://localhost:8000`** in your browser.

---

## 🏛️ System Architecture

```
[ Frontline Health Worker (ASHA / ANM) ]
          │  ▲
          │  │ 1. Spoken Symptoms (Hinglish/Regional Dialect)
          │  │    & Spoken Agent Directives (Audio Feedback)
          ▼  │
┌────────────────────────────────────────────────────────┐
│             SwasthyaVaani Terminal Engine              │
│                                                        │
│  ┌────────────────────────┐  ┌──────────────────────┐  │
│  │   Wispr Flow Audio     │  │   Computer Vision    │  │
│  │   Speech-to-Intent     │  │   Biomarker Engine   │  │
│  │  • Filler Word Strip   │  │  • Conjunctival Pallor│ │
│  │  • Clinical NER        │  │  • MUAC Arm Tape Zone│  │
│  │  • Indian Dialects     │  │  • RDT Cassette Bands│  │
│  └───────────┬────────────┘  └──────────┬───────────┘  │
│              │                          │              │
│              ▼                          ▼              │
│       ┌────────────────────────────────────────┐       │
│       │   Multimodal IMNCI Triage Fusion Agent  │       │
│       │   • Danger Signs Evaluation            │       │
│       │   • Risk Scoring (0 to 100)            │       │
│       │   • Emergency Clinical Actions         │       │
│       └───────────────────┬────────────────────┘       │
└───────────────────────────┼────────────────────────────┘
                            │
              ┌─────────────┴─────────────┐
              ▼                           ▼
    [ 108 Emergency Dispatch ]   [ ABDM FHIR R4 Record ]
    Automated Referral Route     Encrypted JSON Bundle
```

---

## 🧪 Pre-Calibrated Clinical Scenarios Included
The application includes 4 authentic Indian clinical scenarios to demonstrate immediate multimodal functionality:
1. **Case 1: Severe Acute Malnutrition (SAM) + Severe Anemia (RED ALERT)** — 14-month-old female with bilateral pedal edema, anorexia, marked conjunctival pallor, and red-zone MUAC (<115mm). Triggers 108 emergency referral to District Nutritional Rehabilitation Centre (NRC).
2. **Case 2: Moderate Malnutrition (MAM) + Acute Diarrhea (YELLOW PRIORITY)** — 22-month-old male with loose stools, some dehydration, and yellow-zone MUAC (121mm). Initiates Plan B ORS and zinc protocol.
3. **Case 3: Febrile Child with Positive Falciparum Malaria RDT (RED ALERT)** — 36-month-old male with chills, high fever, and positive C+T line detection on rapid test strip.
4. **Case 4: Mild Cough & Cold, Well-Nourished (GREEN ROUTINE)** — 8-month-old female with mild coryza and green-zone MUAC (>125mm). Guidance on maternal counseling and routine immunization.

---

## 💼 Business Model & Gram Panchayat Hub Scalability

### The Challenge of Rural Deployment
Distributing 1.4 million individual medical hardware scanners across India would require prohibitive capital expenditure.

### The SwasthyaVaani Hub Solution
Instead of personal devices, **2 to 3 shared diagnostic kits are deployed per Gram Panchayat**, housed at the local Sub-Centre / Ayushman Arogya Mandir. Frontline ASHAs check out kits for their designated village cluster rotation.
- **Cost Reduction:** Cuts procurement capex by over **80%** while achieving **100% village coverage**.
- **Addressable Market (TAM):** 250,000 Gram Panchayats and 150,000 Ayushman Arogya Mandirs across India.
- **Revenue Model:** B2G and B2B SaaS licensing at ₹1,500/Panchayat/month.
- **Revenue Potential:** ₹450 Crores (\$54M USD) Annual Recurring Revenue (ARR) within India's \$21B digital health market.

---

## 🛡️ Ayushman Bharat (ABDM) Compliance
SwasthyaVaani generates verified **HL7 FHIR R4 Document Bundles** containing:
- `Patient` (ABHA ID identifier, age, guardian details)
- `Practitioner` (Certified ASHA/ANM health registry ID)
- `Observation` (LOINC 75325-1 spoken narrative, LOINC 56072-2 MUAC circumference, SNOMED-CT 271804006 conjunctival pallor)
- `DiagnosticReport` (Official triage conclusion, risk category, and emergency referral destination)

---

## 👥 Co-Founders
- **Sidharth Unni** (`sidharthunni45@gmail.com`) — Co-Founder
- **Karthikeya Chowdary Mannam** — Co-Founder
- **Kashinadh Nair** — Co-Founder
