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
| `--color-primary-cyan` | `#06B6D4` | Primary brand accent, active waveforms | Voice intelligence & clarity |
| `--color-primary-blue` | `#3B82F6` | Interactive buttons, telemetry links | Clinical precision |
| `--color-vitality-emerald` | `#10B981` | Green triage tier, healthy vitals | Hope, life, normal recovery |
| `--color-alert-amber` | `#F59E0B` | Yellow priority triage, caution | Prompt clinical attention |
| `--color-emergency-crimson` | `#EF4444` | Red urgent alert, 108 dispatch | Critical referral, immediate transfer |

### 2.2 Surface & Glassmorphism Tokens
| Token Name | Value | Usage |
| :--- | :--- | :--- |
| `--bg-canvas` | `#0B0F19` | Deep slate canvas background |
| `--bg-card` | `rgba(17, 24, 39, 0.75)` | Frosted bento card surface |
| `--bg-card-hover` | `rgba(31, 41, 55, 0.85)` | Interactive hovered card |
| `--border-glass` | `rgba(255, 255, 255, 0.08)` | Subtle border highlight |
| `--border-glow-cyan` | `rgba(6, 182, 212, 0.40)` | Active focus / listening glow |
| `--backdrop-blur` | `blur(16px)` | Glassmorphism blur depth |

---

## 3. Typography Hierarchy

| Level | Font Family | Size | Weight | Line Height | Usage |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Display 1** | *Plus Jakarta Sans* | `48px - 64px` | 800 (ExtraBold) | 1.1 | Landing Hero Title |
| **Heading 2** | *Plus Jakarta Sans* | `32px - 40px` | 700 (Bold) | 1.2 | Section Headers |
| **Heading 3** | *Plus Jakarta Sans* | `20px - 24px` | 600 (SemiBold) | 1.3 | Bento Card Titles |
| **Body UI** | *Inter* | `15px - 16px` | 400 - 500 (Medium) | 1.5 | General descriptions |
| **Telemetry / Code** | *JetBrains Mono* | `12px - 14px` | 600 (Bold) | 1.4 | Clinical metrics & HUD |

---

## 4. UI Component Patterns

### 4.1 Bento Grid Layout
* Rounded corners: `18px - 24px`.
* Dual-layered borders: Inside `1px solid rgba(255, 255, 255, 0.08)` with subtle outer shadow `0 20px 40px -15px rgba(0, 0, 0, 0.6)`.
* Radial ambient glow beneath high-priority cards.

### 4.2 Voice Audio Waveform
* Bars: 32 individual frequency columns with reactive height scaling.
* Ambient gradient: Cyan (`#06B6D4`) transitioning to Emerald (`#10B981`).
* Pulse animation: 1.4s infinite cubic-bezier breathing animation when microphone is active.

### 4.3 Optical Reticle Scanner
* 4-corner targeting brackets with pulsing crosshair center.
* Telemetry readout pill displaying live histogram and normalized erythema index.
