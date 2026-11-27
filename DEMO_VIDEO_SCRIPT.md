# SwasthyaVaani - Hackathon Demo Video Script
**Target Duration:** 2 minutes 45 seconds (Strictly < 3:00)  
**Live Demo URL:** https://sidharthunni.github.io/swasthyavaani/  
**GitHub:** https://github.com/sidharthunni/swasthyavaani  

---

## Visual Timeline & Spoken Script

### ⏱️ 0:00 – 0:30 | The Crisis in Rural Bharat (Why Voice is 10x)
* **Visual:** Open Pitch Deck Page 1 or zoom in on the title terminal header with the subtitle: *"Voice-Directed Multimodal Pediatric Triage for Rural Bharat"*.
* **Spoken Audio (English):**
  > "Every year in India, over 1.2 million children under five suffer preventable complications from Severe Acute Malnutrition, acute anemia, and sepsis.
  > 
  > Why? Because at the frontline in rural village huts, an ASHA worker or nurse is physically holding a crying, feverish infant with one hand and examining them with the other. She cannot type complicated text into smartphone forms with clinical gloves on. In dim lighting, visual signs like conjunctival pallor or arm tape readings are easily misread.
  > 
  > This is **SwasthyaVaani**—an offline-capable, voice-directed diagnostic terminal that turns Wispr Flow's conversational intelligence and computer vision into an AI pediatric assistant."

---

### ⏱️ 0:30 – 1:15 | Hands-Free Voice Intake (Powered by Wispr Flow)
* **Visual:** Switch to the live terminal tab (https://sidharthunni.github.io/swasthyavaani/).
* **Actions:**
  1. Click **Scenario: Case 1 - Severe Acute Malnutrition + Severe Anemia**.
  2. Click the **Dictate** microphone button to show the active animated audio waveform.
  3. Highlight the transcript box and extracted entities.
* **Spoken Audio:**
  > "Watch how simple clinical intake becomes. An ASHA worker in Bihar speaks naturally in mixed Hindi:
  > 
  > *'Bacha do din se doodh nahi pee raha hai, bahut sust hai, matlab aankhein safed dikh rahi hain aur bukhar bhi hai.'*
  > 
  > Wispr Flow cleans out conversational hesitations like 'matlab' and clinical noise, immediately extracting structured parameters: Age 14 months, fever duration 3 days, lethargic, unable to breastfeed, and severe pallor suspected.
  > 
  > But SwasthyaVaani doesn't just listen—it talks back. Listen to the directive audio:"
* **Actions:**
  4. Click **Play Audio Guidance (TTS)**. Hear the spoken voice guidance instructing the worker to inspect the conjunctiva and arm circumference.

---

### ⏱️ 1:15 – 1:55 | Voice-Directed Computer Vision HUD
* **Visual:** Direct the camera to the Optical Biomarker HUD panel in the terminal.
* **Actions:**
  1. Toggle between **Conjunctiva Pallor**, **MUAC Arm Tape**, and **Malaria RDT**.
  2. Click **Scan & Analyze Biomarker**. The HUD runs histogram normalization and highlights the erythema index / color zone.
* **Spoken Audio:**
  > "Guided by the AI's spoken command, the health worker aims the terminal camera or USB otoscope at the child's lower eyelid.
  > 
  > Our computer vision pipeline computes the conjunctival erythema index, detecting severe pallor with 91% confidence, corresponding to a hemoglobin level below 6 grams per deciliter.
  > 
  > Next, she scans the Mid-Upper Arm Circumference tape. The reticle locks onto the band: Red Zone, 109.5 millimeters—confirming Severe Acute Malnutrition."

---

### ⏱️ 1:55 – 2:25 | Official IMNCI Protocol Triage & Emergency 108 Dispatch
* **Visual:** Scroll down to the Triage & Protocol Action Center.
* **Actions:**
  1. Show the glowing **RED URGENT** alert banner and the Risk Score: 94/100.
  2. Point out the step-by-step ICMR/WHO IMNCI directives (Vitamin A, 10% dextrose, keep warm).
  3. Click **Dispatch 108 Ambulance**.
* **Spoken Audio:**
  > "SwasthyaVaani instantly fuses the spoken history with the optical biomarkers against official WHO and ICMR IMNCI pediatric guidelines.
  > 
  > It issues a **RED URGENT ALERT**: Risk score 94 out of 100. It instructs the worker: do NOT force feed; administer initial 10% dextrose to prevent hypoglycemic shock; keep warm to avoid hypothermia.
  > 
  > With a single tap or spoken command, she triggers an emergency 108 ambulance dispatch with the exact GPS coordinates of the Gram Panchayat."

---

### ⏱️ 2:25 – 2:45 | ABDM FHIR R4 Electronic Health Record & GTM Scale
* **Visual:** Click **View ABDM FHIR JSON**. The modal pops up showing the complete FHIR R4 Document Bundle.
* **Actions:**
  1. Scroll through the generated JSON (Patient, Practitioner, Composition, Condition, Observation).
  2. Switch to the GitHub repo showing zero secret keys and Docker compose.
* **Spoken Audio:**
  > "Every triage record automatically generates an Ayushman Bharat Digital Mission (ABDM) FHIR R4 Document Bundle linked to the child's ABHA ID, seamlessly syncing with India's national health stack when connectivity returns.
  > 
  > The entire project runs with zero secret keys out of the box via Docker, and scales via a Gram Panchayat hub-and-spoke hardware model across 1.4 million ASHAs.
  > 
  > SwasthyaVaani: Voice-first intelligence saving rural children's lives. Thank you."

---

## Recording Tips for YouTube Submission
1. **Screen Resolution:** Record in 1080p (1920x1080) in full screen (press F11 on the browser).
2. **Audio:** Speak clearly at a moderate, confident pace.
3. **Upload Setting:** Upload to YouTube as **Unlisted** or **Public**.
4. **Title:** `SwasthyaVaani - Scaler x Wispr Flow Hackathon 2026 Round 2 Demo`
5. **Description:**
```text
SwasthyaVaani (स्वास्थ्यवाणी): India's First Voice-Directed Multimodal Pediatric Triage Terminal for Rural Bharat.
Built for the Scaler x Wispr Flow Hackathon 2026 (Round 2).

GitHub Repository: https://github.com/sidharthunni/swasthyavaani
Live Demo Terminal: https://sidharthunni.github.io/swasthyavaani/
Pitch Deck: https://github.com/sidharthunni/swasthyavaani/blob/main/README.md

Co-Founders:
- Sidharth Unni
- Karthikeya Chowdary Mannam
- Kashinadh Nair
```
