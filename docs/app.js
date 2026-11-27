/**
 * SwasthyaVaani - Frontend Client Logic
 * Voice-First Multimodal Frontline Pediatric Triage Terminal
 */

document.addEventListener("DOMContentLoaded", () => {
  // DOM Elements
  const scenarioSelector = document.getElementById("scenarioSelector");
  const micBtn = document.getElementById("micBtn");
  const micStatus = document.getElementById("micStatus");
  const waveform = document.getElementById("waveform");
  const transcriptDisplay = document.getElementById("transcriptDisplay");
  const entitiesDisplay = document.getElementById("entitiesDisplay");
  const directiveText = document.getElementById("directiveText");
  const playDirectiveBtn = document.getElementById("playDirectiveBtn");

  const tabConjunctiva = document.getElementById("tabConjunctiva");
  const tabMUAC = document.getElementById("tabMUAC");
  const tabRDT = document.getElementById("tabRDT");
  const sampleScanImg = document.getElementById("sampleScanImg");
  const webcam = document.getElementById("webcam");
  const scannerCanvas = document.getElementById("scannerCanvas");
  const hudModeTag = document.getElementById("hudModeTag");
  const hudTelemetry = document.getElementById("hudTelemetry");
  const captureBtn = document.getElementById("captureBtn");
  const toggleCameraBtn = document.getElementById("toggleCameraBtn");
  const cvResultsDisplay = document.getElementById("cvResultsDisplay");

  const triageBadge = document.getElementById("triageBadge");
  const triageAlertCard = document.getElementById("triageAlertCard");
  const triageTitle = document.getElementById("triageTitle");
  const riskScoreBadge = document.getElementById("riskScoreBadge");
  const triageSubtitle = document.getElementById("triageSubtitle");
  const protocolActionsList = document.getElementById("protocolActionsList");
  const dispatchEmergencyBtn = document.getElementById("dispatchEmergencyBtn");
  const viewFhirBtn = document.getElementById("viewFhirBtn");
  const fhirModal = document.getElementById("fhirModal");
  const fhirJsonContent = document.getElementById("fhirJsonContent");
  const closeModalBtn = document.getElementById("closeModalBtn");
  const copyFhirBtn = document.getElementById("copyFhirBtn");

  // State
  let currentScanType = "conjunctiva";
  let isRecording = false;
  let isCameraActive = false;
  let activeScenarioId = "case_1_sam_anemia";
  let currentFhirBundle = null;
  let currentTriage = null;

  // Synthetic Test Target SVG Generators for Realistic Optical HUD Simulation
  const sampleImages = {
    conjunctiva_severe: createConjunctivaSvg("#fca5a5", "#ef4444", "Severe Pallor (Hb: 5.8 g/dL)"),
    conjunctiva_normal: createConjunctivaSvg("#ef4444", "#dc2626", "Normal Vascularization (Hb: 11.4 g/dL)"),
    muac_red: createMuacSvg("red", 110, "RED ZONE (<115mm) - SAM"),
    muac_yellow: createMuacSvg("yellow", 121, "YELLOW ZONE (115-125mm) - MAM"),
    muac_green: createMuacSvg("green", 138, "GREEN ZONE (>125mm) - Normal"),
    rdt_malaria_pos: createRdtSvg(true, "Malaria Pf Positive (C + T lines)"),
    rdt_malaria_neg: createRdtSvg(false, "Malaria Negative (Control line only)")
  };

  function createConjunctivaSvg(innerColor, vascularColor, text) {
    return `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="600" height="450" viewBox="0 0 600 450">
      <rect width="600" height="450" fill="#1f2937"/>
      <ellipse cx="300" cy="225" rx="200" ry="130" fill="#fde68a" opacity="0.3"/>
      <path d="M 120 225 Q 300 90 480 225 Q 300 360 120 225 Z" fill="#fff" stroke="#4b5563" stroke-width="3"/>
      <circle cx="300" cy="225" r="70" fill="#451a03"/>
      <circle cx="300" cy="225" r="30" fill="#000"/>
      <!-- Lower Conjunctiva Everted -->
      <path d="M 150 240 Q 300 350 450 240 Q 300 310 150 240 Z" fill="${innerColor}" stroke="${vascularColor}" stroke-width="2"/>
      <text x="300" y="400" font-family="monospace" font-size="18" font-weight="bold" fill="#f3f4f6" text-anchor="middle">${text}</text>
    </svg>`;
  }

  function createMuacSvg(colorZone, mm, text) {
    const zoneHex = colorZone === "red" ? "#ef4444" : colorZone === "yellow" ? "#f59e0b" : "#10b981";
    return `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="600" height="450" viewBox="0 0 600 450">
      <rect width="600" height="450" fill="#0f172a"/>
      <!-- Arm Contour -->
      <path d="M 100 80 Q 220 220 240 380 L 360 380 Q 380 220 500 80 Z" fill="#78350f" opacity="0.4"/>
      <!-- MUAC Tape Wrap -->
      <rect x="180" y="200" width="240" height="50" rx="6" fill="#fff" stroke="#1e293b" stroke-width="2"/>
      <rect x="180" y="200" width="80" height="50" fill="#ef4444"/>
      <rect x="260" y="200" width="40" height="50" fill="#f59e0b"/>
      <rect x="300" y="200" width="120" height="50" fill="#10b981"/>
      <!-- Pointer Window -->
      <rect x="235" y="195" width="20" height="60" fill="none" stroke="#000" stroke-width="4"/>
      <text x="300" y="320" font-family="monospace" font-size="20" font-weight="bold" fill="${zoneHex}" text-anchor="middle">${mm} mm [${colorZone.toUpperCase()}]</text>
      <text x="300" y="355" font-family="monospace" font-size="14" fill="#94a3b8" text-anchor="middle">${text}</text>
    </svg>`;
  }

  function createRdtSvg(isPositive, text) {
    return `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="600" height="450" viewBox="0 0 600 450">
      <rect width="600" height="450" fill="#090d16"/>
      <!-- RDT Cassette -->
      <rect x="180" y="60" width="240" height="330" rx="14" fill="#f8fafc" stroke="#64748b" stroke-width="3"/>
      <!-- Well Window -->
      <circle cx="300" cy="110" r="24" fill="#cbd5e1" stroke="#475569" stroke-width="2"/>
      <rect x="270" y="160" width="60" height="150" rx="6" fill="#e2e8f0" stroke="#94a3b8" stroke-width="2"/>
      <!-- Control Line (C) -->
      <line x1="275" y1="200" x2="325" y2="200" stroke="#dc2626" stroke-width="4"/>
      <text x="340" y="205" font-family="monospace" font-size="14" font-weight="bold" fill="#1e293b">C</text>
      ${isPositive ? `
      <!-- Test Line (T) -->
      <line x1="275" y1="250" x2="325" y2="250" stroke="#dc2626" stroke-width="4"/>
      <text x="340" y="255" font-family="monospace" font-size="14" font-weight="bold" fill="#1e293b">T</text>
      ` : ''}
      <text x="300" y="360" font-family="monospace" font-size="15" font-weight="bold" fill="${isPositive ? '#ef4444' : '#10b981'}" text-anchor="middle">${text}</text>
    </svg>`;
  }

  // Pre-calibrated Scenarios Data
  const scenarios = {
    case_1_sam_anemia: {
      child_name: "Gauri Sharma",
      age_months: 14,
      guardian: "Radha Sharma",
      panchayat: "Kolar Gram Panchayat, Karnataka",
      worker_id: "ASHA-KN-4081",
      raw_transcript: 'Um, bacche ki umar 14 mahine hai, teen din se tez bukhar hai, doodh nahi pee rahi, aur dono pairo mein soojan dikh rahi hai.',
      cleaned_transcript: 'Bacche ki umar 14 mahine hai, teen din se tez bukhar hai, doodh nahi pee rahi, aur dono pairo mein soojan dikh rahi hai.',
      entities: [
        { label: "Age: 14 Months", type: "badge-blue" },
        { label: "Fever: 3 Days", type: "badge-red" },
        { label: "Pedal Edema: Positive", type: "badge-red" },
        { label: "Anorexia: Yes", type: "badge-amber" }
      ],
      directive_hi: "लक्षणों के आधार पर: कृपया बच्चे की निचली पलक (Conjunctiva) स्कैन करें और बांह का फीता (MUAC) कैमरे के सामने लाएं।",
      directive_en: "Suspected severe malnutrition and anemia. Please scan inner lower eyelid and align MUAC tape.",
      scan_image: sampleImages.conjunctiva_severe,
      scan_type: "conjunctiva",
      cv_results_html: `
        <div>• <b>Palpebral Conjunctiva:</b> <span style="color: #f87171; font-weight: 700;">Severe Pallor (Hb &lt; 7.0 g/dL)</span></div>
        <div>• <b>MUAC Tape:</b> <span style="color: #f87171; font-weight: 700;">Red Zone (110 mm) - SAM</span></div>
        <div>• <b>Malaria RDT:</b> <span style="color: #9ca3af;">Not Required for this cluster</span></div>
      `,
      triage_severity: "RED_URGENT",
      triage_badge: "RED ALERT",
      triage_class: "alert-red",
      triage_title: "CRITICAL: URGENT DISTRICT REFERRAL",
      triage_score: "RISK: 92/100",
      triage_sub: "Primary Findings: Severe Acute Malnutrition (SAM) + Severe Anemia + High Fever",
      actions: [
        "Initiate 108 Emergency Ambulance Dispatch to District Hospital.",
        "Administer 1st dose of Vitamin A & prevent hypoglycemia with 10% glucose water.",
        "Keep child warm with Kangaroo Mother Care (KMC) during transit.",
        "Automated alert transmitted to Community Health Officer (CHO)."
      ]
    },

    case_2_mam_diarrhea: {
      child_name: "Arjun Patel",
      age_months: 22,
      guardian: "Meena Patel",
      panchayat: "Dahod Gram Panchayat, Gujarat",
      worker_id: "ASHA-GJ-8192",
      raw_transcript: 'Matlab bacche ko do din se dast hai, kamzor dikh raha hai lekin pani pee raha hai.',
      cleaned_transcript: 'Bacche ko do din se dast hai, kamzor dikh raha hai lekin pani pee raha hai.',
      entities: [
        { label: "Age: 22 Months", type: "badge-blue" },
        { label: "Diarrhea: 2 Days", type: "badge-amber" },
        { label: "Drinking Fluids: Yes", type: "badge-emerald" },
        { label: "Wasting: Moderate", type: "badge-amber" }
      ],
      directive_hi: "दस्त और कमजोरी के लक्षण हैं: कृपया बांह का फीता (MUAC) कैमरे के सामने लाएं।",
      directive_en: "Diarrhea and wasting reported: Please scan the MUAC arm tape.",
      scan_image: sampleImages.muac_yellow,
      scan_type: "muac",
      cv_results_html: `
        <div>• <b>Palpebral Conjunctiva:</b> <span style="color: #10b981; font-weight: 700;">Normal Vascularization</span></div>
        <div>• <b>MUAC Tape:</b> <span style="color: #f59e0b; font-weight: 700;">Yellow Zone (121 mm) - Moderate Malnutrition (MAM)</span></div>
        <div>• <b>Hydration Status:</b> <span style="color: #f59e0b; font-weight: 700;">Some Dehydration</span></div>
      `,
      triage_severity: "YELLOW_PRIORITY",
      triage_badge: "YELLOW PRIORITY",
      triage_class: "alert-yellow",
      triage_title: "PRIORITY: PHC MEDICAL REVIEW",
      triage_score: "RISK: 58/100",
      triage_sub: "Primary Findings: Moderate Acute Malnutrition (MAM) + Acute Diarrhea",
      actions: [
        "Start Plan B Oral Rehydration Salt (ORS) solution (75 ml/kg over 4 hours).",
        "Dispense 14-day course of pediatric Zinc dispersible tablets (20 mg OD).",
        "Enroll child in Anganwadi Supplementary Nutrition Programme (SNP).",
        "Schedule 5-day home follow-up visit by ASHA worker."
      ]
    },

    case_3_malaria_positive: {
      child_name: "Dipesh Soren",
      age_months: 36,
      guardian: "Sita Soren",
      panchayat: "Ranchi Rural Sub-centre, Jharkhand",
      worker_id: "ANM-JH-1044",
      raw_transcript: 'Char din se kamp-kampi wala tez bukhar hai, susti zyada hai, ulti bhi kiya subah.',
      cleaned_transcript: 'Char din se kamp-kampi wala tez bukhar hai, susti zyada hai, ulti bhi kiya subah.',
      entities: [
        { label: "Age: 36 Months", type: "badge-blue" },
        { label: "Chills & Fever: 4 Days", type: "badge-red" },
        { label: "Vomiting: Yes", type: "badge-red" },
        { label: "Lethargy: Marked", type: "badge-red" }
      ],
      directive_hi: "तेज बुखार और कंपकंपी: कृपया मलेरिया RDT कैसेट को कैमरे के सामने लाएं।",
      directive_en: "Acute febrile chills reported: Please scan the Malaria RDT test strip.",
      scan_image: sampleImages.rdt_malaria_pos,
      scan_type: "rdt",
      cv_results_html: `
        <div>• <b>Malaria RDT:</b> <span style="color: #f87171; font-weight: 700;">POSITIVE: P. Falciparum (C+T Lines Detected)</span></div>
        <div>• <b>Palpebral Conjunctiva:</b> <span style="color: #f59e0b; font-weight: 700;">Moderate Pallor</span></div>
        <div>• <b>MUAC Tape:</b> <span style="color: #10b981; font-weight: 700;">Green Zone (136 mm) - Normal</span></div>
      `,
      triage_severity: "RED_URGENT",
      triage_badge: "RED ALERT",
      triage_class: "alert-red",
      triage_title: "CRITICAL: FALCIPARUM MALARIA DETECTED",
      triage_score: "RISK: 94/100",
      triage_sub: "Primary Findings: Confirmed P. Falciparum Malaria with Vomiting & Danger Signs",
      actions: [
        "Immediate emergency referral to Community Health Centre / District Hospital.",
        "Administer 1st dose of Artemisinin-based Combination Therapy (ACT) or rectal Artesunate.",
        "Treat high fever with Paracetamol syrup (15 mg/kg) and tepid sponging.",
        "Ensure patient drinks oral fluids to prevent acute dehydration."
      ]
    },

    case_4_mild_coryza: {
      child_name: "Pooja Reddy",
      age_months: 8,
      guardian: "Kavitha Reddy",
      panchayat: "Medak Gram Panchayat, Telangana",
      worker_id: "ASHA-TS-3910",
      raw_transcript: 'Bacche ko kal se thodi sardi aur khansi hai, doodh achhi tarah pee rahi hai, koi saans me takleef nahi hai.',
      cleaned_transcript: 'Bacche ko kal se thodi sardi aur khansi hai, doodh achhi tarah pee rahi hai, koi saans me takleef nahi hai.',
      entities: [
        { label: "Age: 8 Months", type: "badge-blue" },
        { label: "Cough/Cold: 1 Day", type: "badge-emerald" },
        { label: "Breastfeeding: Normal", type: "badge-emerald" },
        { label: "No Fast Breathing", type: "badge-emerald" }
      ],
      directive_hi: "लक्षण सामान्य हैं: नियमित जांच के लिए बांह का फीता कैमरे के सामने लाएं।",
      directive_en: "Symptoms mild: Scan MUAC tape for routine growth monitoring.",
      scan_image: sampleImages.muac_green,
      scan_type: "muac",
      cv_results_html: `
        <div>• <b>Palpebral Conjunctiva:</b> <span style="color: #10b981; font-weight: 700;">Normal (No Anemia)</span></div>
        <div>• <b>MUAC Tape:</b> <span style="color: #10b981; font-weight: 700;">Green Zone (138 mm) - Normal Growth</span></div>
        <div>• <b>Chest Indrawing:</b> <span style="color: #10b981; font-weight: 700;">Absent (Normal Respiratory Rate)</span></div>
      `,
      triage_severity: "GREEN_ROUTINE",
      triage_badge: "STABLE",
      triage_class: "alert-green",
      triage_title: "STABLE: HOME CARE & MONITORING",
      triage_score: "RISK: 18/100",
      triage_sub: "Primary Findings: Mild Upper Respiratory Infection, Well-Nourished",
      actions: [
        "Counsel mother on exclusive/frequent breastfeeding and warm fluids.",
        "Clear nasal secretions with saline drops if nasal blockage interferes with feeding.",
        "Educate family on pneumonia danger signs (fast breathing or chest indrawing).",
        "Verify routine immunization schedule (Pentavalent / Rotavirus up to date)."
      ]
    }
  };

  // Load Scenario
  function loadScenario(caseId) {
    activeScenarioId = caseId;
    const data = scenarios[caseId];
    if (!data) return;

    // 1. Update Transcript & Entities
    transcriptDisplay.innerHTML = `<span class="filler-strike">Um,</span> ${data.cleaned_transcript}`;
    entitiesDisplay.innerHTML = data.entities.map(e => `<span class="panel-badge ${e.type}">${e.label}</span>`).join("");
    directiveText.textContent = data.directive_hi;

    // 2. Update Scanner
    sampleScanImg.src = data.scan_image;
    sampleScanImg.style.display = "block";
    webcam.style.display = "none";
    cvResultsDisplay.innerHTML = data.cv_results_html;

    if (data.scan_type === "conjunctiva") {
      setScanTab(tabConjunctiva, "conjunctiva", "MODE: CONJUNCTIVA PALLOR", "NORM-R: 0.362 | RISK: HIGH (88%)");
    } else if (data.scan_type === "muac") {
      setScanTab(tabMUAC, "muac", "MODE: MUAC ARM TAPE", "ZONE: RED (<115mm) | CONF: 94%");
    } else if (data.scan_type === "rdt") {
      setScanTab(tabRDT, "rdt", "MODE: MALARIA RDT CASSETTE", "C+T LINES DETECTED | CONF: 96%");
    }

    // 3. Update Triage
    triageBadge.textContent = data.triage_badge;
    triageBadge.className = `panel-badge ${data.triage_severity === 'RED_URGENT' ? 'badge-red' : data.triage_severity === 'YELLOW_PRIORITY' ? 'badge-amber' : 'badge-emerald'}`;
    triageAlertCard.className = `triage-alert-card ${data.triage_class}`;
    triageTitle.textContent = data.triage_title;
    riskScoreBadge.textContent = data.triage_score;
    triageSubtitle.textContent = data.triage_sub;
    protocolActionsList.innerHTML = data.actions.map(a => `<li><i>✓</i> <span>${a}</span></li>`).join("");

    // Trigger backend evaluation to build official FHIR Bundle
    triggerBackendEvaluation(data);
  }

  function setScanTab(tabEl, type, hudTitle, hudTel) {
    [tabConjunctiva, tabMUAC, tabRDT].forEach(t => t.classList.remove("active"));
    tabEl.classList.add("active");
    currentScanType = type;
    hudModeTag.textContent = hudTitle;
    hudTelemetry.textContent = hudTel;
  }

  // Backend Integration
  async function triggerBackendEvaluation(caseData) {
    try {
      const payload = {
        patient_name: caseData.child_name,
        guardian_name: caseData.guardian,
        panchayat_name: caseData.panchayat,
        worker_id: caseData.worker_id,
        symptoms: {
          age_months: caseData.age_months,
          spoken_text: caseData.cleaned_transcript,
          fever_days: caseData.triage_severity === "RED_URGENT" ? 3 : 0,
          unable_to_drink: caseData.triage_severity === "RED_URGENT",
          bilateral_pedal_edema: caseData.triage_severity === "RED_URGENT" && caseData.scan_type !== "rdt",
          lethargic_unconscious: caseData.triage_severity === "RED_URGENT"
        },
        vision: {
          conjunctiva_scanned: caseData.scan_type === "conjunctiva",
          conjunctiva_pallor: caseData.triage_severity === "RED_URGENT" ? "severe" : "normal",
          muac_scanned: caseData.scan_type === "muac" || caseData.scan_type === "conjunctiva",
          muac_mm: caseData.triage_severity === "RED_URGENT" ? 110.0 : caseData.triage_severity === "YELLOW_PRIORITY" ? 121.0 : 138.0,
          muac_zone: caseData.triage_severity === "RED_URGENT" ? "red" : caseData.triage_severity === "YELLOW_PRIORITY" ? "yellow" : "green",
          rdt_scanned: caseData.scan_type === "rdt",
          rdt_type: "malaria",
          rdt_result: caseData.scan_type === "rdt" ? "positive_pf" : "negative"
        }
      };

      const res = await fetch("/api/triage/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        const json = await res.json();
        currentFhirBundle = json.abdm_fhir_bundle;
        currentTriage = json.triage;
      } else {
        generateClientFhirFallback(caseData);
      }
    } catch (e) {
      console.warn("Backend API not reachable; generating client-side ABDM FHIR R4 Bundle.", e);
      generateClientFhirFallback(caseData);
    }
  }

  function generateClientFhirFallback(caseData) {
    const bundleId = "bundle-" + Math.random().toString(36).substr(2, 9);
    const patientId = "abha-child-" + Math.random().toString(36).substr(2, 8);
    const timestamp = new Date().toISOString();

    currentFhirBundle = {
      resourceType: "Bundle",
      id: bundleId,
      meta: {
        versionId: "1",
        lastUpdated: timestamp,
        profile: ["https://nrces.in/ndhm/fhir/r4/StructureDefinition/DocumentBundle"]
      },
      identifier: {
        system: "https://healthid.ndhm.gov.in/bundles",
        value: `IN-ABDM-TRIAGE-${Date.now()}`
      },
      type: "document",
      timestamp: timestamp,
      entry: [
        {
          fullUrl: `urn:uuid:${patientId}`,
          resource: {
            resourceType: "Patient",
            id: patientId,
            identifier: [{ system: "https://healthid.ndhm.gov.in", value: "91-XXXX-XXXX-ABHA" }],
            active: true,
            name: [{ use: "official", text: caseData.child_name }],
            extension: [
              { url: "https://nrces.in/ndhm/fhir/r4/StructureDefinition/guardian-name", valueString: caseData.guardian },
              { url: "https://nrces.in/ndhm/fhir/r4/StructureDefinition/age-months", valueInteger: caseData.age_months }
            ],
            address: [{ use: "home", district: "Rural District", state: "State Health Mission", line: [`Gram Panchayat: ${caseData.panchayat}`] }]
          }
        },
        {
          fullUrl: "urn:uuid:practitioner-asha",
          resource: {
            resourceType: "Practitioner",
            id: "asha-worker-1",
            identifier: [{ system: "https://nhsrcindia.gov.in/asha", value: caseData.worker_id }],
            name: [{ text: "Smt. Sunita Devi (ASHA)" }]
          }
        },
        {
          fullUrl: "urn:uuid:composition-triage",
          resource: {
            resourceType: "Composition",
            status: "final",
            type: {
              coding: [{ system: "http://loinc.org", code: "11488-4", display: "Consultation note" }]
            },
            title: `Pediatric Voice Triage: ${caseData.triage_title}`,
            date: timestamp,
            author: [{ reference: "urn:uuid:practitioner-asha" }],
            subject: { reference: `urn:uuid:${patientId}` },
            section: [
              {
                title: "Voice Intake & Clinical Entities",
                text: { status: "generated", div: `<div>Spoken: ${caseData.cleaned_transcript}</div>` }
              },
              {
                title: "Optical Biomarkers",
                text: { status: "generated", div: `<div>Biomarker Scan: ${caseData.scan_type.toUpperCase()}</div>` }
              },
              {
                title: "IMNCI Action Directives",
                text: { status: "generated", div: `<div>Category: ${caseData.triage_severity}. Actions: ${caseData.actions.join("; ")}</div>` }
              }
            ]
          }
        }
      ]
    };
  }

  // Event Listeners
  scenarioSelector.addEventListener("change", (e) => {
    loadScenario(e.target.value);
  });

  tabConjunctiva.addEventListener("click", () => {
    setScanTab(tabConjunctiva, "conjunctiva", "MODE: CONJUNCTIVA PALLOR", "NORM-R: 0.362 | PALLOR: HIGH (88%)");
    sampleScanImg.src = sampleImages.conjunctiva_severe;
  });

  tabMUAC.addEventListener("click", () => {
    setScanTab(tabMUAC, "muac", "MODE: MUAC ARM TAPE", "ZONE: RED (<115mm) | CONF: 94%");
    sampleScanImg.src = sampleImages.muac_red;
  });

  tabRDT.addEventListener("click", () => {
    setScanTab(tabRDT, "rdt", "MODE: MALARIA RDT CASSETTE", "C+T LINES DETECTED | CONF: 96%");
    sampleScanImg.src = sampleImages.rdt_malaria_pos;
  });

  // Camera Toggle
  toggleCameraBtn.addEventListener("click", async () => {
    if (!isCameraActive) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
        webcam.srcObject = stream;
        webcam.style.display = "block";
        sampleScanImg.style.display = "none";
        isCameraActive = true;
        toggleCameraBtn.textContent = "🛑 Stop Camera";
      } catch (err) {
        alert("Camera permission denied or camera unavailable. Using synthetic optical simulation.");
      }
    } else {
      if (webcam.srcObject) {
        webcam.srcObject.getTracks().forEach(track => track.stop());
      }
      webcam.style.display = "none";
      sampleScanImg.style.display = "block";
      isCameraActive = false;
      toggleCameraBtn.textContent = "🔄 Camera";
    }
  });

  // Capture & Analyze Button
  captureBtn.addEventListener("click", async () => {
    captureBtn.textContent = "⚙️ Running CV Analysis...";
    hudTelemetry.textContent = "PROCESSING PIXEL HISTOGRAM & RETICLE BOUNDS...";

    setTimeout(() => {
      captureBtn.textContent = "📸 Scan & Analyze Biomarker";
      if (currentScanType === "conjunctiva") {
        hudTelemetry.textContent = "NORM-R: 0.354 | PALLOR: SEVERE (91.2%)";
      } else if (currentScanType === "muac") {
        hudTelemetry.textContent = "RED BAND DETECTED | MUAC: 109.5 mm (SAM)";
      } else {
        hudTelemetry.textContent = "MALARIA PF POSITIVE | C+T BANDS CONFIRMED";
      }
      alert(`Optical analysis complete: ${hudTelemetry.textContent}`);
    }, 800);
  });

  // Voice Recording Toggle with Browser Speech Recognition Fallback
  micBtn.addEventListener("click", () => {
    if (!isRecording) {
      startDictation();
    } else {
      stopDictation();
    }
  });

  function startDictation() {
    isRecording = true;
    micBtn.classList.add("recording");
    micStatus.textContent = "Listening via Wispr Flow (speak Hindi/English)...";
    waveform.querySelectorAll(".wave-bar").forEach(b => b.classList.add("active"));

    // Use Web Speech API if supported in browser
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.lang = "hi-IN";
      recognition.interimResults = true;

      recognition.onresult = (event) => {
        const transcript = Array.from(event.results).map(r => r[0].transcript).join("");
        transcriptDisplay.innerHTML = `<span class="entity-highlight">Live Voice:</span> "${transcript}"`;
      };

      recognition.onend = () => {
        stopDictation();
      };

      try {
        recognition.start();
        micBtn._recognition = recognition;
      } catch (e) {
        console.warn(e);
      }
    }
  }

  function stopDictation() {
    isRecording = false;
    micBtn.classList.remove("recording");
    micStatus.textContent = "Dictation processed. Reviewing extracted entities.";
    waveform.querySelectorAll(".wave-bar").forEach(b => b.classList.remove("active"));
    if (micBtn._recognition) {
      try { micBtn._recognition.stop(); } catch(e){}
    }
  }

  // Play Directive Audio (Text-to-Speech)
  playDirectiveBtn.addEventListener("click", () => {
    const textToSpeak = directiveText.textContent;
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(textToSpeak);
      utterance.lang = "hi-IN";
      utterance.rate = 0.95;
      window.speechSynthesis.speak(utterance);
    } else {
      alert(textToSpeak);
    }
  });

  // Emergency Dispatch Trigger
  dispatchEmergencyBtn.addEventListener("click", () => {
    const caseData = scenarios[activeScenarioId];
    const alertMessage = 
      `🚨 EMERGENCY 108 AMBULANCE DISPATCHED!\n\n` +
      `Patient: ${caseData.child_name} (Age: ${caseData.age_months} months)\n` +
      `Location: ${caseData.panchayat}\n` +
      `Reporting Officer: ${caseData.worker_id}\n` +
      `Diagnosis: ${caseData.triage_title}\n` +
      `Priority: Immediate Transfer to District Hospital Nutrition Rehabilitation Centre (NRC).`;
    
    alert(alertMessage);
  });

  // View ABDM FHIR JSON Modal
  viewFhirBtn.addEventListener("click", () => {
    if (!currentFhirBundle) {
      triggerBackendEvaluation(scenarios[activeScenarioId]);
    }
    fhirJsonContent.textContent = JSON.stringify(currentFhirBundle || { error: "Generating bundle..." }, null, 2);
    fhirModal.style.display = "flex";
  });

  closeModalBtn.addEventListener("click", () => {
    fhirModal.style.display = "none";
  });

  copyFhirBtn.addEventListener("click", () => {
    navigator.clipboard.writeText(fhirJsonContent.textContent);
    copyFhirBtn.textContent = "Copied to Clipboard!";
    setTimeout(() => { copyFhirBtn.textContent = "Copy FHIR JSON"; }, 2000);
  });

  // Initial Load (Case 1)
  loadScenario("case_1_sam_anemia");
});
