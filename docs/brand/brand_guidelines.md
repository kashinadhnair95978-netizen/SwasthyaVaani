# SwasthyaVaani - Brand Guidelines & Design Tokens
**Version:** 2.0.0 (Commercial Production Edition)  
**Design Standard:** Dribbble-Grade Frontline Clinical Glassmorphism  
**Target:** Ayushman Bharat Digital Mission (ABDM) / National Health Mission (NHM) Procurement  

---

## 1. Brand Identity & Philosophy

### 1.1 Brand Essence
* **Brand Name:** SwasthyaVaani (स्वास्थ्यवाणी)
* **Tagline:** India's Voice-First Pediatric Triage OS
* **Core Value Proposition:** Removing manual typing friction from rural healthcare by uniting Wispr Flow conversational voice intelligence with computer vision diagnostics at the village doorstep.

### 1.2 Brand Voice
* **Clinical & Authoritative:** Grounded strictly in WHO / ICMR IMNCI guidelines.
* **Empathetic & Frontline-First:** Built for the realities of ASHA workers examining crying infants in low-light, off-grid huts.
* **Future-Proof & Sovereign:** Native to India's Ayushman Bharat Digital Mission (ABDM) and DISHA data privacy laws.

---

## 2. Color System & Design Tokens

### 2.1 Primary & Accent Palettes
| Token Name | Hex Code | Usage | Meaning |
| :--- | :--- | :--- | :--- |
| `--black` | `#000000` | Primary canvas | Quiet, precise backdrop |
| `--charcoal` | `#111111` | Elevated surfaces | Product structure |
| `--surface` | `#1C1C1E` | Interactive controls | Tactile depth |
| `--grey` | `#86868B` | Secondary text and metadata | Calm hierarchy |
| `--light` | `#F5F5F7` | Primary typography and CTAs | Clarity |
| `--white` | `#FFFFFF` | Maximum contrast | Focus |
| `--clinical-green` | `#30D158` | Verified / normal clinical status | Medical clarity only |
| `--clinical-yellow` | `#FFD60A` | Priority clinical status | Medical clarity only |
| `--clinical-red` | `#FF453A` | Urgent clinical status, 108 dispatch | Medical clarity only |

### 2.2 Surface & Glassmorphism Tokens
| Token Name | Value | Usage |
| :--- | :--- | :--- |
| `--bg-canvas` | `#000000` | Primary canvas |
| `--workspace` | `#FFFFFF` | Clinical application surface |
| `--workspace-soft` | `#F5F5F7` | Clinical application grouping surface |
| `--border-subtle` | `rgba(255, 255, 255, 0.10)` | Dark-surface hairline |
| `--workspace-line` | `#D2D2D7` | Light-surface separator |
| `--backdrop-blur` | `blur(20px)` | Navigation and modal depth |

---

## 3. Typography Hierarchy

| Level | Font Family | Size | Weight | Line Height | Usage |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Display 1** | *SF Pro Display / Inter* | `42px - 76px` | 600 (SemiBold) | 1.06 | Landing Hero Title |
| **Heading 2** | *SF Pro Display / Inter* | `32px - 48px` | 600 (SemiBold) | 1.1 | Section Headers |
| **Heading 3** | *SF Pro Display / Inter* | `20px - 26px` | 600 (SemiBold) | 1.2 | Feature Titles |
| **Body UI** | *Inter* | `14px - 16px` | 400 - 500 (Medium) | 1.6 | General descriptions |
| **Telemetry / Code** | *JetBrains Mono* | `10px - 12px` | 500 - 600 | 1.4 | Clinical metrics & HUD |

---

## 4. UI Component Patterns

### 4.1 Bento Grid Layout
* Rounded corners: `18px - 24px`.
* Dual-layered borders: Inside `1px solid rgba(255, 255, 255, 0.08)` with subtle outer shadow `0 20px 40px -15px rgba(0, 0, 0, 0.6)`.
* Restrained hairline borders and deep shadows; no decorative gradients.

### 4.2 Voice Audio Waveform
* Bars: 18 individual frequency columns with reactive height scaling.
* Idle bars are calibrated grey; active session uses clinical red (`#FF453A`) only while recording.
* Smooth breathing animation while the microphone is active.

### 4.3 Optical Reticle Scanner
* 4-corner targeting brackets with pulsing crosshair center.
* Telemetry readout pill displaying live histogram and normalized erythema index.
