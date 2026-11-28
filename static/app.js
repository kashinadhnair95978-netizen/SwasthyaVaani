/**
 * SwasthyaVaani - Commercial Showcase & Interactive Sandbox Logic
 */

document.addEventListener("DOMContentLoaded", () => {
  // DOM Elements
  const scenarioSelector = document.getElementById("scenarioSelector");
  const micBtn = document.getElementById("micBtn");
  const micStatus = document.getElementById("micStatus");
  const waveform = document.getElementById("waveform");
  const transcriptBox = document.getElementById("transcriptBox");
  const entityPills = document.getElementById("entityPills");
  const directiveText = document.getElementById("directiveText");
  const playDirectiveBtn = document.getElementById("playDirectiveBtn");
  const caseContextCard = document.querySelector(".case-context-card");
  const activePatientName = document.getElementById("activePatientName");
  const activePatientMeta = document.getElementById("activePatientMeta");

  const hudViewscreen = document.querySelector(".hud-viewscreen");
  const hudTargetImg = document.getElementById("hudTargetImg");
  const hudTelemetry = document.getElementById("hudTelemetry");
  const scanBiomarkerBtn = document.getElementById("scanBiomarkerBtn");
  const scanStatus = document.getElementById("scanStatus");

  const triageBadge = document.getElementById("triageBadge");
  const triageAlertCard = document.getElementById("triageAlertCard");
  const triageTitle = document.getElementById("triageTitle");
  const riskScore = document.getElementById("riskScore");
  const riskMeterFill = document.getElementById("riskMeterFill");
  const triageActionsList = document.getElementById("triageActionsList");
  const dispatchAmbulanceBtn = document.getElementById("dispatchAmbulanceBtn");
  const viewFhirModalBtn = document.getElementById("viewFhirModalBtn");

  // Modal
  const fhirModal = document.getElementById("fhirModal");
  const fhirJson = document.getElementById("fhirJson");
  const closeModalBtn = document.getElementById("closeModalBtn");
  const copyFhirBtn = document.getElementById("copyFhirBtn");

  const pilotModal = document.getElementById("pilotModal");
  const openPilotBtn = document.getElementById("openPilotBtn");
  const openHeroPilotBtn = document.getElementById("openHeroPilotBtn");
  const closePilotModalBtn = document.getElementById("closePilotModalBtn");
  const pilotForm = document.getElementById("pilotForm");

  // ROI Calculator
  const panchayatSlider = document.getElementById("panchayatSlider");
  const panchayatVal = document.getElementById("panchayatVal");
  const capexSaved = document.getElementById("capexSaved");
  const livesProtected = document.getElementById("livesProtected");

  // Synthetic Test Target SVGs
  const sampleImages = {
    conjunctiva: createConjunctivaSvg("#D2D2D7", "#FF453A", "Severe Pallor (Hb: 5.8 g/dL)"),
    muac: createMuacSvg("red", 110, "RED ZONE (<115mm) - SAM"),
    rdt: createRdtSvg(true, "Malaria Pf Positive (C + T lines)")
  };

  function createConjunctivaSvg(innerColor, vascularColor, text) {
    const rawSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400">
      <rect width="600" height="400" fill="#111111"/>
      <ellipse cx="300" cy="200" rx="190" ry="120" fill="#FFFFFF" opacity="0.10"/>
      <path d="M 130 200 Q 300 80 470 200 Q 300 320 130 200 Z" fill="#FFFFFF" stroke="#86868B" stroke-width="3"/>
      <circle cx="300" cy="200" r="65" fill="#1C1C1E"/>
      <circle cx="300" cy="200" r="28" fill="#000000"/>
      <path d="M 160 215 Q 300 310 440 215 Q 300 270 160 215 Z" fill="${innerColor}" stroke="${vascularColor}" stroke-width="2"/>
      <text x="300" y="360" font-family="'JetBrains Mono', monospace" font-size="16" font-weight="bold" fill="#F5F5F7" text-anchor="middle">${text}</text>
    </svg>`;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(rawSvg);
  }

  function createMuacSvg(colorZone, mm, text) {
    const rawSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400">
      <rect width="600" height="400" fill="#000000"/>
      <path d="M 120 70 Q 220 190 240 340 L 360 340 Q 380 190 480 70 Z" fill="#1C1C1E" opacity="0.6"/>
      <rect x="180" y="180" width="240" height="46" rx="6" fill="#FFFFFF" stroke="#86868B" stroke-width="2"/>
      <rect x="180" y="180" width="80" height="46" fill="#FF453A"/>
      <rect x="260" y="180" width="40" height="46" fill="#FFD60A"/>
      <rect x="300" y="180" width="120" height="46" fill="#30D158"/>
      <rect x="235" y="175" width="20" height="56" fill="none" stroke="#000000" stroke-width="4"/>
      <text x="300" y="280" font-family="'JetBrains Mono', monospace" font-size="18" font-weight="bold" fill="#FF453A" text-anchor="middle">${mm} mm [${colorZone.toUpperCase()}]</text>
      <text x="300" y="315" font-family="'JetBrains Mono', monospace" font-size="13" fill="#86868B" text-anchor="middle">${text}</text>
    </svg>`;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(rawSvg);
  }

  function createRdtSvg(isPositive, text) {
    const rawSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400">
      <rect width="600" height="400" fill="#000000"/>
      <rect x="200" y="50" width="200" height="300" rx="12" fill="#F5F5F7" stroke="#86868B" stroke-width="3"/>
      <circle cx="300" cy="95" r="20" fill="#D2D2D7" stroke="#1C1C1E" stroke-width="2"/>
      <rect x="275" y="140" width="50" height="140" rx="6" fill="#FFFFFF" stroke="#86868B" stroke-width="2"/>
      <line x1="280" y1="180" x2="320" y2="180" stroke="#FF453A" stroke-width="4"/>
      <text x="265" y="185" font-family="'JetBrains Mono', monospace" font-size="12" fill="#1C1C1E">C</text>
      ${isPositive ? '<line x1="280" y1="210" x2="320" y2="210" stroke="#FF453A" stroke-width="4"/><text x="265" y="215" font-family="\'JetBrains Mono\', monospace" font-size="12" fill="#FF453A">T</text>' : ''}
      <text x="300" y="325" font-family="'JetBrains Mono', monospace" font-size="14" font-weight="bold" fill="#F5F5F7" text-anchor="middle">${text}</text>
    </svg>`;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(rawSvg);
  }

  // Pre-loaded Scenarios
  const scenarios = {
    case_1: {
      patient: "Aarav Kumar (14 months)",
      guardian: "Sunita Devi",
      panchayat: "Chiraigaon GP, Varanasi",
      worker: "ASHA-UP-VNS-042",
      raw_speech: "Bacha do din se doodh nahi pee raha hai, bahut sust hai, matlab aankhein safed dikh rahi hain aur bukhar bhi hai.",
      cleaned: "Bacha do din se doodh nahi pee raha hai, bahut sust hai, aankhein safed dikh rahi hain aur bukhar bhi hai.",
      entities: [
        { label: "Age: 14m", type: "badge-cyan" },
        { label: "Fever: 3d", type: "badge-cyan" },
        { label: "Lethargy", type: "badge-amber" },
        { label: "Unable to Feed", type: "badge-urgent" },
        { label: "Pallor Suspected", type: "badge-urgent" }
      ],
      directive: "सावधान: बच्चे में गंभीर कुपोषण और एनीमिया के लक्षण हैं। कृपया आँख की निचली पलक और ऊपरी बांह (MUAC) का तुरंत कैमरा स्कैन करें।",
      scan_type: "conjunctiva",
      telemetry: "NORM-R: 0.354 | PALLOR: SEVERE (91.2%)",
      triage_severity: "RED_URGENT",
      triage_title: "RED ALERT: SEVERE ACUTE MALNUTRITION + SEVERE ANEMIA",
      risk_score: "94 / 100",
      actions: [
        "Do NOT force feed solid foods; risk of aspiration.",
        "Administer initial 10% Dextrose (50ml) to avert hypoglycemic coma.",
        "Keep child warm with blanket / skin contact to prevent hypothermia.",
        "Trigger immediate 108 Ambulance referral to District Hospital Nutrition Rehabilitation Centre (NRC)."
      ]
    },
    case_2: {
      patient: "Ananya Patel (28 months)",
      guardian: "Meena Patel",
      panchayat: "Dhanpur GP, Dahod",
      worker: "ASHA-GJ-DHD-019",
      raw_speech: "Bachi ko teen din se tez bukhar hai, matlab pasli chal rahi hai aur saans lene me dikat hai.",
      cleaned: "Bachi ko teen din se tez bukhar hai, pasli chal rahi hai aur saans lene me dikat hai.",
      entities: [
        { label: "Age: 28m", type: "badge-cyan" },
        { label: "Fever: 3d", type: "badge-cyan" },
        { label: "Fast Breathing", type: "badge-amber" },
        { label: "Chest Indrawing", type: "badge-urgent" }
      ],
      directive: "छाती में खिंचाव और तेज सांस दर्ज की गई है। श्वसन दर की पुष्टि करें और ऑक्सीजन संतृप्ति की जांच करें।",
      scan_type: "muac",
      telemetry: "YELLOW BAND DETECTED | MUAC: 121.0 mm (MAM)",
      triage_severity: "YELLOW_PRIORITY",
      triage_title: "YELLOW ALERT: SEVERE PNEUMONIA WITH MODERATE WASTING",
      risk_score: "78 / 100",
      actions: [
        "Administer first dose of dispersible Amoxicillin (250mg) immediately.",
        "Soothe throat with warm fluids; clear airway.",
        "Arrange priority transport to Community Health Centre (CHC) within 4 hours.",
        "Instruct mother on danger signs: stridor or cyanosis."
      ]
    },
    case_3: {
      patient: "Priya Murmu (36 months)",
      guardian: "Shanti Murmu",
      panchayat: "Bariatu GP, Ranchi",
      worker: "ASHA-JH-RNC-104",
      raw_speech: "Bachi ko kampkamp ke sath tez bukhar aata hai, ulti ho rahi hai, khana chhod diya hai.",
      cleaned: "Bachi ko kampkamp ke sath tez bukhar aata hai, ulti ho rahi hai, khana chhod diya hai.",
      entities: [
        { label: "Age: 36m", type: "badge-cyan" },
        { label: "Rigors / Chills", type: "badge-amber" },
        { label: "Vomiting", type: "badge-amber" },
        { label: "RDT Indicated", type: "badge-urgent" }
      ],
      directive: "मलेरिया स्थानिक क्षेत्र में कंपकंपी के साथ बुखार। तुरंत उंगली से रक्त की बूंद लेकर रैपिड डायग्नोस्टिक टेस्ट (RDT) स्ट्रिप को स्कैन करें।",
      scan_type: "rdt",
      telemetry: "MALARIA PF POSITIVE | C+T BANDS CONFIRMED",
      triage_severity: "RED_URGENT",
      triage_title: "RED ALERT: FALCIPARUM MALARIA WITH DANGER SIGNS",
      risk_score: "91 / 100",
      actions: [
        "Administer first dose of Artemisinin-based Combination Therapy (ACT).",
        "Give single dose of Paracetamol (10-15mg/kg) for high fever (>38.5C).",
        "Provide frequent sips of ORS to prevent dehydration from vomiting.",
        "Emergency referral to District Hospital; initiate zero-delay 108 protocol."
      ]
    }
  };

  let activeCase = scenarios.case_1;
  let isRecording = false;

  function loadCase(caseKey, animate = false) {
    activeCase = scenarios[caseKey];
    if (!activeCase) return;

    if (activePatientName) activePatientName.textContent = activeCase.patient;
    if (activePatientMeta) {
      activePatientMeta.textContent = `Guardian: ${activeCase.guardian} • Worker: ${activeCase.worker} • ${activeCase.panchayat}`;
    }

    transcriptBox.innerHTML = `<span class="filler-strike">Um,</span> "${activeCase.cleaned}"`;
    entityPills.innerHTML = activeCase.entities.map(e => `<span class="entity-tag ${e.type}">${e.label}</span>`).join("");
    directiveText.textContent = activeCase.directive;

    hudTargetImg.src = sampleImages[activeCase.scan_type];
    hudTelemetry.textContent = activeCase.telemetry;

    const isUrgent = activeCase.triage_severity === "RED_URGENT";
    triageBadge.textContent = activeCase.triage_severity.replace("_", " ");
    triageBadge.className = `status-badge ${isUrgent ? 'badge-urgent' : 'badge-live'}`;
    triageAlertCard.classList.toggle("is-urgent", isUrgent);
    triageAlertCard.classList.toggle("is-priority", !isUrgent);
    triageTitle.textContent = activeCase.triage_title;
    riskScore.textContent = `RISK: ${activeCase.risk_score}`;

    if (riskMeterFill) {
      const numericRisk = parseInt(activeCase.risk_score, 10);
      riskMeterFill.style.width = `${Math.max(0, Math.min(100, Number.isFinite(numericRisk) ? numericRisk : 0))}%`;
    }

    triageActionsList.innerHTML = activeCase.actions.map(a => `<li><i aria-hidden="true">✓</i> <span>${a}</span></li>`).join("");

    if (animate) {
      const refreshTargets = [caseContextCard, triageAlertCard].filter(Boolean);
      refreshTargets.forEach((el) => el.classList.add("is-refreshing"));
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          refreshTargets.forEach((el) => el.classList.remove("is-refreshing"));
        });
      });
    }
  }

  // Switch Case
  scenarioSelector.addEventListener("change", (e) => {
    loadCase(e.target.value, true);
  });

  function checkPractitionerAccess() {
    if (window.PractitionerGate && !window.PractitionerGate.isVerified()) {
      const verifyModal = document.getElementById("verifyModal");
      if (verifyModal) verifyModal.style.display = "flex";
      return false;
    }
    return true;
  }

  // Microphone toggle
  micBtn.addEventListener("click", () => {
    if (!checkPractitionerAccess()) return;
    isRecording = !isRecording;
    micBtn.setAttribute("aria-pressed", String(isRecording));
    micStatus.classList.toggle("badge-recording", isRecording);
    if (isRecording) {
      micBtn.style.background = "#FF453A";
      micStatus.textContent = "Listening via Wispr Flow (speak Hindi/English)...";
      waveform.querySelectorAll(".wave-bar").forEach(b => b.classList.add("active"));

      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.lang = "hi-IN";
        recognition.interimResults = true;
        recognition.onresult = (ev) => {
          const text = Array.from(ev.results).map(r => r[0].transcript).join("");
          transcriptBox.innerHTML = `<span style="color:#1C1C1E;">Live Dictation:</span> "${text}"`;
        };
        try { recognition.start(); micBtn._rec = recognition; } catch(e){}
      }
    } else {
      micBtn.style.background = "#000000";
      micStatus.textContent = "Intake recorded. Hesitation fillers stripped.";
      waveform.querySelectorAll(".wave-bar").forEach(b => b.classList.remove("active"));
      if (micBtn._rec) { try { micBtn._rec.stop(); } catch(e){} }
    }
  });

  // TTS Voice directive
  playDirectiveBtn.addEventListener("click", () => {
    if (!checkPractitionerAccess()) return;
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utt = new SpeechSynthesisUtterance(directiveText.textContent);
      utt.lang = "hi-IN";
      utt.rate = 0.95;
      window.speechSynthesis.speak(utt);
    } else {
      alert(directiveText.textContent);
    }
  });

  // Optical scan
  scanBiomarkerBtn.addEventListener("click", () => {
    if (!checkPractitionerAccess()) return;

    if (scanBiomarkerBtn._statusTimer) clearTimeout(scanBiomarkerBtn._statusTimer);
    if (scanBiomarkerBtn._clearTimer) clearTimeout(scanBiomarkerBtn._clearTimer);

    scanBiomarkerBtn.textContent = "Processing pixel histogram...";
    scanBiomarkerBtn.classList.add("is-busy");
    scanBiomarkerBtn.setAttribute("aria-busy", "true");
    if (hudViewscreen) hudViewscreen.classList.add("is-scanning");
    if (scanStatus) {
      scanStatus.textContent = "Processing pixel histogram...";
      scanStatus.classList.add("is-visible");
      scanStatus.classList.remove("is-complete");
    }

    scanBiomarkerBtn._statusTimer = setTimeout(() => {
      scanBiomarkerBtn.textContent = "Scan & Analyze Biomarker";
      scanBiomarkerBtn.classList.remove("is-busy");
      scanBiomarkerBtn.removeAttribute("aria-busy");
      if (hudViewscreen) hudViewscreen.classList.remove("is-scanning");
      if (scanStatus) {
        scanStatus.textContent = `Analysis complete · ${hudTelemetry.textContent}`;
        scanStatus.classList.add("is-complete");
      }
      alert(`Optical CV Analysis Complete:\n${hudTelemetry.textContent}`);

      scanBiomarkerBtn._clearTimer = setTimeout(() => {
        if (scanStatus) {
          scanStatus.textContent = "";
          scanStatus.classList.remove("is-visible", "is-complete");
        }
      }, 2400);
    }, 600);
  });

  // Emergency dispatch
  dispatchAmbulanceBtn.addEventListener("click", () => {
    if (!checkPractitionerAccess()) return;
    alert(
      `🚨 EMERGENCY 108 AMBULANCE DISPATCHED!\n\n` +
      `Patient: ${activeCase.patient}\n` +
      `Location: ${activeCase.panchayat}\n` +
      `Primary Finding: ${activeCase.triage_title}\n` +
      `Priority: Immediate Transfer to District Hospital Nutrition Rehabilitation Centre (NRC).`
    );
  });

  // ABDM FHIR JSON modal
  viewFhirModalBtn.addEventListener("click", () => {
    const fhirDoc = {
      resourceType: "Bundle",
      id: "bundle-" + Math.random().toString(36).substr(2, 9),
      meta: {
        versionId: "1",
        lastUpdated: new Date().toISOString(),
        profile: ["https://nrces.in/ndhm/fhir/r4/StructureDefinition/DocumentBundle"]
      },
      type: "document",
      entry: [
        {
          fullUrl: "urn:uuid:patient-1",
          resource: {
            resourceType: "Patient",
            name: [{ text: activeCase.patient }],
            address: [{ district: "Rural District", line: [activeCase.panchayat] }]
          }
        },
        {
          fullUrl: "urn:uuid:practitioner-asha",
          resource: {
            resourceType: "Practitioner",
            identifier: [{ system: "https://nhsrcindia.gov.in/asha", value: activeCase.worker }],
            name: [{ text: "Smt. Sunita Devi (ASHA)" }]
          }
        },
        {
          fullUrl: "urn:uuid:composition-triage",
          resource: {
            resourceType: "Composition",
            status: "final",
            title: activeCase.triage_title,
            section: [
              { title: "Voice Intake", text: { status: "generated", div: `<div>Spoken: ${activeCase.cleaned}</div>` } },
              { title: "Biomarker Telemetry", text: { status: "generated", div: `<div>${activeCase.telemetry}</div>` } },
              { title: "Clinical Actions", text: { status: "generated", div: `<div>${activeCase.actions.join("; ")}</div>` } }
            ]
          }
        }
      ]
    };

    fhirJson.textContent = JSON.stringify(fhirDoc, null, 2);
    fhirModal.style.display = "flex";
  });

  closeModalBtn.addEventListener("click", () => { fhirModal.style.display = "none"; });
  copyFhirBtn.addEventListener("click", () => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      const pendingCopy = navigator.clipboard.writeText(fhirJson.textContent);
      if (pendingCopy && typeof pendingCopy.catch === "function") pendingCopy.catch(() => {});
    }
    copyFhirBtn.textContent = "Copied!";
    setTimeout(() => { copyFhirBtn.textContent = "Copy JSON"; }, 2000);
  });

  function setupModalDismiss(modal) {
    if (!modal) return;
    modal.addEventListener("click", (event) => {
      if (event.target === modal) modal.style.display = "none";
    });
  }

  setupModalDismiss(fhirModal);
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    [fhirModal, pilotModal].forEach((modal) => {
      if (modal && getComputedStyle(modal).display === "flex") modal.style.display = "none";
    });
  });

  // Panchayat Hub ROI Calculator
  function updateCalculator() {
    const count = parseInt(panchayatSlider.value, 10);
    panchayatVal.textContent = count.toLocaleString("en-IN");
    
    // 1 Panchayat = ~5 ASHA workers
    // Smartphone capex per ASHA: INR 12,000 * 5 = INR 60,000
    // SwasthyaVaani hub kit per Panchayat: INR 15,000
    // Net capex savings = INR 45,000 per GP
    const savingsInrCr = ((count * 45000) / 10000000).toFixed(2);
    capexSaved.textContent = `₹${savingsInrCr} Cr`;

    // Projected lives saved: ~4 critical cases timely referred per GP per year
    const lives = Math.round(count * 4.2);
    livesProtected.textContent = lives.toLocaleString("en-IN");
  }

  panchayatSlider.addEventListener("input", updateCalculator);
  updateCalculator();

  // Pilot Modal
  [openPilotBtn, openHeroPilotBtn].forEach(btn => {
    if (btn) btn.addEventListener("click", () => { pilotModal.style.display = "flex"; });
  });

  closePilotModalBtn.addEventListener("click", () => { pilotModal.style.display = "none"; });
  setupModalDismiss(pilotModal);

  pilotForm.addEventListener("submit", (e) => {
    e.preventDefault();
    alert("Thank you! Your Gram Panchayat Pilot Request has been received. Our health-tech deployment team will contact you within 24 hours.");
    pilotModal.style.display = "none";
  });

  // Coordinated entrance and scroll reveals — transform/opacity only, no layout shift.
  function setupRevealMotion() {
    const reveals = Array.from(document.querySelectorAll(".reveal"));
    if (!reveals.length) return;

    const reduceMotion = window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduceMotion || !("IntersectionObserver" in window)) {
      reveals.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const groupIndex = new Map();
    reveals.forEach((el) => {
      const parent = el.parentElement || document.body;
      const index = groupIndex.get(parent) || 0;
      groupIndex.set(parent, index + 1);
      el.style.setProperty("--reveal-delay", `${Math.min(index * 70, 280)}ms`);
    });

    document.documentElement.classList.add("motion-ready");

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.06, rootMargin: "0px 0px -6% 0px" });

    reveals.forEach((el) => observer.observe(el));
  }

  setupRevealMotion();

  // Responsive navigation (visual behaviour only)
  const navToggle = document.getElementById("navToggle");
  const navbar = document.querySelector(".navbar");
  if (navToggle && navbar) {
    navToggle.addEventListener("click", () => {
      const isOpen = navbar.classList.toggle("menu-open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });
    document.querySelectorAll("#navLinks a").forEach((link) => {
      link.addEventListener("click", () => {
        navbar.classList.remove("menu-open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Initial Case 1 load
  loadCase("case_1");
});
