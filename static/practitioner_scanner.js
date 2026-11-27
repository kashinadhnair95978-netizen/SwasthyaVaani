/**
 * SwasthyaVaani - Medical Practitioner Credential Verification Gateway
 * Simulates ABDM Healthcare Professional Registry (HPR) & Government ID Verification
 */

const PractitionerGate = {
  SESSION_KEY: "swasthya_practitioner_session",

  // Authentic Sample Government Health IDs
  SAMPLE_CREDENTIALS: {
    asha_varanasi: {
      type: "ASHA",
      name: "Smt. Sunita Devi",
      reg_id: "ASHA-UP-VNS-042",
      authority: "National Health Mission, Govt of Uttar Pradesh",
      designation: "Certified Accredited Social Health Activist (ASHA)",
      district: "Varanasi (Chiraigaon GP)",
      status: "ACTIVE_VERIFIED",
      valid_thru: "2028-12-31",
      badge_color: "#10B981",
      get id_svg() {
        return createIdCardSvg("ASHA", "Smt. Sunita Devi", "ASHA-UP-VNS-042", "Govt of Uttar Pradesh - NHM", "#059669");
      }
    },
    anm_dahod: {
      type: "ANM",
      name: "Smt. Rekha Ben Patel",
      reg_id: "ANM-GJ-DHD-088",
      authority: "Gujarat Nursing Council / Health & Family Welfare Dept",
      designation: "Auxiliary Nurse Midwife (ANM Grade 1)",
      district: "Dahod (Dhanpur PHC)",
      status: "ACTIVE_VERIFIED",
      valid_thru: "2027-08-15",
      badge_color: "#06B6D4",
      get id_svg() {
        return createIdCardSvg("ANM", "Smt. Rekha Ben Patel", "ANM-GJ-DHD-088", "Govt of Gujarat - Health Dept", "#0891B2");
      }
    },
    doctor_pediatric: {
      type: "DOCTOR",
      name: "Dr. Rajeshwar Rao, MD",
      reg_id: "NMC-2017-84920",
      authority: "National Medical Commission (NMC India)",
      designation: "Medical Officer / Rural Pediatric Specialist",
      district: "Ranchi District Hospital (NRC Ward)",
      status: "ACTIVE_VERIFIED",
      valid_thru: "2030-05-30",
      badge_color: "#3B82F6",
      get id_svg() {
        return createIdCardSvg("DOCTOR", "Dr. Rajeshwar Rao, MD", "NMC-2017-84920", "National Medical Commission", "#2563EB");
      }
    }
  },

  getCurrentSession() {
    try {
      const data = localStorage.getItem(this.SESSION_KEY);
      return data ? JSON.parse(data) : null;
    } catch (e) {
      return null;
    }
  },

  setSession(credential) {
    localStorage.setItem(this.SESSION_KEY, JSON.stringify(credential));
    this.updateUI();
  },

  clearSession() {
    localStorage.removeItem(this.SESSION_KEY);
    this.updateUI();
  },

  isVerified() {
    const session = this.getCurrentSession();
    return session !== null && session.status === "ACTIVE_VERIFIED";
  },

  init() {
    this.setupListeners();
    this.updateUI();
  },

  setupListeners() {
    const verifyModalBtn = document.getElementById("openVerifyModalBtn");
    const closeVerifyBtn = document.getElementById("closeVerifyModalBtn");
    const verifyModal = document.getElementById("verifyModal");
    const unlockTerminalBtn = document.getElementById("unlockTerminalBtn");
    const lockTerminalBtn = document.getElementById("lockTerminalBtn");
    const evaluatorBypassBtn = document.getElementById("evaluatorBypassBtn");
    const sampleIdSelect = document.getElementById("sampleIdSelect");
    const scanIdCardBtn = document.getElementById("scanIdCardBtn");
    const idCardPreview = document.getElementById("idCardPreview");

    const openModal = () => { if (verifyModal) verifyModal.style.display = "flex"; };
    const closeModal = () => { if (verifyModal) verifyModal.style.display = "none"; };

    if (verifyModalBtn) verifyModalBtn.addEventListener("click", openModal);
    if (unlockTerminalBtn) unlockTerminalBtn.addEventListener("click", openModal);
    if (closeVerifyBtn) closeVerifyBtn.addEventListener("click", closeModal);

    if (lockTerminalBtn) {
      lockTerminalBtn.addEventListener("click", () => {
        this.clearSession();
        alert("Clinical session locked. The terminal has reverted to Public Showcase mode.");
      });
    }

    if (sampleIdSelect && idCardPreview) {
      sampleIdSelect.addEventListener("change", (e) => {
        const cred = this.SAMPLE_CREDENTIALS[e.target.value];
        if (cred) {
          idCardPreview.src = cred.id_svg;
        }
      });
      idCardPreview.src = this.SAMPLE_CREDENTIALS.asha_varanasi.id_svg;
    }

    if (scanIdCardBtn) {
      scanIdCardBtn.addEventListener("click", () => {
        const selectedKey = sampleIdSelect ? sampleIdSelect.value : "asha_varanasi";
        const cred = this.SAMPLE_CREDENTIALS[selectedKey];
        scanIdCardBtn.innerHTML = `<span>Verifying Hologram &amp; ABDM HPR Registry...</span>`;
        
        setTimeout(() => {
          this.setSession(cred);
          scanIdCardBtn.innerHTML = `<span>Verification Confirmed</span>`;
          setTimeout(() => {
            closeModal();
            scanIdCardBtn.innerHTML = `${AppIcons.scan} <span>Scan &amp; Verify Working Card</span>`;
            alert(`Medical Practitioner Verified\n\nName: ${cred.name}\nDesignation: ${cred.designation}\nRegistry ID: ${cred.reg_id}\nDistrict: ${cred.district}\n\nClinical Operating System Unlocked.`);
          }, 500);
        }, 800);
      });
    }

    if (evaluatorBypassBtn) {
      evaluatorBypassBtn.addEventListener("click", () => {
        const cred = this.SAMPLE_CREDENTIALS.asha_varanasi;
        this.setSession(cred);
        closeModal();
        alert(`Institutional Evaluator Pass Activated\n\nLogged in as: ${cred.name} (${cred.reg_id})\nFull clinical terminal, voice dictation, biomarker HUD, and emergency 108 referral unlocked.`);
      });
    }
  },

  updateUI() {
    const verified = this.isVerified();
    const session = this.getCurrentSession();

    const lockedOverlay = document.getElementById("terminalLockedOverlay");
    const terminalGrid = document.getElementById("terminalActiveGrid");
    const statusPill = document.getElementById("practitionerStatusPill");
    const statusText = document.getElementById("practitionerStatusText");
    const lockBtn = document.getElementById("lockTerminalBtn");
    const verifyBtn = document.getElementById("openVerifyModalBtn");

    if (verified && session) {
      if (lockedOverlay) lockedOverlay.style.display = "none";
      if (terminalGrid) {
        terminalGrid.style.filter = "none";
        terminalGrid.style.pointerEvents = "auto";
        terminalGrid.style.opacity = "1";
      }
      if (statusPill) {
        statusPill.className = "practitioner-status-pill pill-verified";
      }
      if (statusText) {
        statusText.innerHTML = `<span class="status-indicator-dot dot-active"></span> <b>${session.name}</b> (${session.reg_id}) &bull; Verified ${session.type}`;
      }
      if (lockBtn) lockBtn.style.display = "inline-flex";
      if (verifyBtn) verifyBtn.style.display = "none";
    } else {
      if (lockedOverlay) lockedOverlay.style.display = "flex";
      if (terminalGrid) {
        terminalGrid.style.filter = "blur(4px)";
        terminalGrid.style.pointerEvents = "none";
        terminalGrid.style.opacity = "0.45";
      }
      if (statusPill) {
        statusPill.className = "practitioner-status-pill pill-public";
      }
      if (statusText) {
        statusText.innerHTML = `<span class="status-indicator-dot dot-locked"></span> Public Showcase &bull; Clinical Suite Gated`;
      }
      if (lockBtn) lockBtn.style.display = "none";
      if (verifyBtn) verifyBtn.style.display = "inline-flex";
    }
  }
};

function createIdCardSvg(type, name, regId, authority, headerColor) {
  const rawSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="360" viewBox="0 0 600 360">
    <defs>
      <linearGradient id="headerGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${headerColor}"/>
        <stop offset="100%" stop-color="#0284c7"/>
      </linearGradient>
    </defs>
    <rect width="600" height="360" rx="18" fill="#0b1120" stroke="#334155" stroke-width="2.5"/>
    <rect width="600" height="72" rx="18" fill="url(#headerGrad)"/>
    <rect y="54" width="600" height="18" fill="url(#headerGrad)"/>
    
    <text x="300" y="38" font-family="'Plus Jakarta Sans', sans-serif" font-size="16" font-weight="800" fill="#ffffff" text-anchor="middle" letter-spacing="2">GOVERNMENT HEALTH SERVICE CREDENTIAL</text>
    <text x="300" y="58" font-family="'Inter', sans-serif" font-size="12" font-weight="600" fill="#e0f2fe" text-anchor="middle" letter-spacing="1">${authority.toUpperCase()}</text>
    
    <!-- Photo Box -->
    <rect x="36" y="96" width="120" height="145" rx="10" fill="#1e293b" stroke="#475569" stroke-width="2"/>
    <circle cx="96" cy="150" r="34" fill="#64748b"/>
    <ellipse cx="96" cy="215" rx="48" ry="30" fill="#475569"/>
    
    <rect x="36" y="252" width="120" height="28" rx="6" fill="${headerColor}" fill-opacity="0.2" stroke="${headerColor}" stroke-width="1"/>
    <text x="96" y="271" font-family="'JetBrains Mono', monospace" font-size="12" font-weight="700" fill="#38bdf8" text-anchor="middle">${type} CADRE</text>

    <!-- Details Box -->
    <text x="180" y="125" font-family="'Inter', sans-serif" font-size="11" font-weight="700" fill="#64748b" letter-spacing="1">PRACTITIONER NAME</text>
    <text x="180" y="148" font-family="'Plus Jakarta Sans', sans-serif" font-size="18" font-weight="800" fill="#f8fafc">${name}</text>

    <text x="180" y="184" font-family="'Inter', sans-serif" font-size="11" font-weight="700" fill="#64748b" letter-spacing="1">OFFICIAL HEALTH REGISTRATION ID</text>
    <text x="180" y="206" font-family="'JetBrains Mono', monospace" font-size="16" font-weight="800" fill="#38bdf8">${regId}</text>

    <text x="180" y="240" font-family="'Inter', sans-serif" font-size="12" font-weight="700" fill="#10b981">ABDM HPR STATUS: VERIFIED ACTIVE</text>
    <text x="180" y="260" font-family="'Inter', sans-serif" font-size="11" fill="#94a3b8">Digital Health Identification Authority of India (DISHA / NDHM)</text>

    <!-- Seal -->
    <rect x="470" y="105" width="95" height="95" rx="12" fill="#0284c7" fill-opacity="0.1" stroke="#38bdf8" stroke-dasharray="5"/>
    <text x="517" y="156" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" fill="#38bdf8" text-anchor="middle">OFFICIAL</text>
    <text x="517" y="172" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="700" fill="#38bdf8" text-anchor="middle">SEAL</text>

    <!-- Barcode -->
    <rect x="36" y="296" width="528" height="34" fill="#020617" rx="6" stroke="#1e293b"/>
    <text x="300" y="318" font-family="'JetBrains Mono', monospace" font-size="15" letter-spacing="6" fill="#64748b" text-anchor="middle">||| | ||||| | ||| |||| | || | ||| || |||</text>
  </svg>`;

  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(rawSvg);
}

document.addEventListener("DOMContentLoaded", () => {
  PractitionerGate.init();
});
