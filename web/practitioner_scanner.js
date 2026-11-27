/**
 * SwasthyaVaani - Medical Practitioner Credential Verification Gateway
 * Simulates ABDM Healthcare Professional Registry (HPR) & Government ID Verification
 */

const PractitionerGate = {
  SESSION_KEY: "swasthya_practitioner_session",

  // Authentic Sample Government Health IDs for instant simulation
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
      id_svg: createIdCardSvg("ASHA", "Smt. Sunita Devi", "ASHA-UP-VNS-042", "Govt of Uttar Pradesh - NHM", "#059669")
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
      id_svg: createIdCardSvg("ANM", "Smt. Rekha Ben Patel", "ANM-GJ-DHD-088", "Govt of Gujarat - Health Dept", "#0891B2")
    },
    doctor_pediatric: {
      type: "DOCTOR",
      name: "Dr. Rajeshwar Rao, MBBS, MD (Pediatrics)",
      reg_id: "NMC-2017-84920",
      authority: "National Medical Commission (NMC India)",
      designation: "Medical Officer / Rural Pediatric Specialist",
      district: "Ranchi District Hospital (NRC Ward)",
      status: "ACTIVE_VERIFIED",
      valid_thru: "2030-05-30",
      badge_color: "#3B82F6",
      id_svg: createIdCardSvg("DOCTOR", "Dr. Rajeshwar Rao", "NMC-2017-84920", "National Medical Commission", "#2563EB")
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

    if (verifyModalBtn) {
      verifyModalBtn.addEventListener("click", () => {
        verifyModal.style.display = "flex";
      });
    }

    if (unlockTerminalBtn) {
      unlockTerminalBtn.addEventListener("click", () => {
        verifyModal.style.display = "flex";
      });
    }

    if (closeVerifyBtn) {
      closeVerifyBtn.addEventListener("click", () => {
        verifyModal.style.display = "none";
      });
    }

    if (lockTerminalBtn) {
      lockTerminalBtn.addEventListener("click", () => {
        this.clearSession();
        alert("Clinical session locked. The terminal has reverted to Public View mode.");
      });
    }

    // Sample ID selection
    if (sampleIdSelect && idCardPreview) {
      sampleIdSelect.addEventListener("change", (e) => {
        const cred = this.SAMPLE_CREDENTIALS[e.target.value];
        if (cred) {
          idCardPreview.src = cred.id_svg;
        }
      });
      // Initial preview
      idCardPreview.src = this.SAMPLE_CREDENTIALS.asha_varanasi.id_svg;
    }

    // Scan ID Card button
    if (scanIdCardBtn) {
      scanIdCardBtn.addEventListener("click", () => {
        const selectedKey = sampleIdSelect.value;
        const cred = this.SAMPLE_CREDENTIALS[selectedKey];
        scanIdCardBtn.textContent = "Scanning QR & Hologram OCR...";
        
        setTimeout(() => {
          this.setSession(cred);
          scanIdCardBtn.textContent = "Verified & Approved ✓";
          setTimeout(() => {
            verifyModal.style.display = "none";
            scanIdCardBtn.textContent = "🔍 Scan & Verify Government Card";
            alert(`Medical Practitioner Verified!\n\nName: ${cred.name}\nDesignation: ${cred.designation}\nRegistry ID: ${cred.reg_id}\nDistrict: ${cred.district}\n\nClinical OS Unlocked.`);
          }, 600);
        }, 1000);
      });
    }

    // Instant Hackathon Evaluator Bypass
    if (evaluatorBypassBtn) {
      evaluatorBypassBtn.addEventListener("click", () => {
        const cred = this.SAMPLE_CREDENTIALS.asha_varanasi;
        this.setSession(cred);
        verifyModal.style.display = "none";
        alert(`Evaluator Pass Activated!\n\nLogged in as: ${cred.name} (${cred.reg_id})\nFull clinical terminal, voice dictation, biomarker HUD, and emergency 108 referral unlocked for evaluation.`);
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
        statusPill.style.display = "inline-flex";
        statusPill.style.background = "rgba(16, 185, 129, 0.15)";
        statusPill.style.borderColor = "rgba(16, 185, 129, 0.4)";
      }
      if (statusText) {
        statusText.innerHTML = `🟢 <b>${session.name}</b> (${session.reg_id}) &bull; Verified ${session.type}`;
        statusText.style.color = "#10B981";
      }
      if (lockBtn) lockBtn.style.display = "inline-flex";
      if (verifyBtn) verifyBtn.style.display = "none";
    } else {
      if (lockedOverlay) lockedOverlay.style.display = "flex";
      if (terminalGrid) {
        terminalGrid.style.filter = "blur(4px)";
        terminalGrid.style.pointerEvents = "none";
        terminalGrid.style.opacity = "0.5";
      }
      if (statusPill) {
        statusPill.style.display = "inline-flex";
        statusPill.style.background = "rgba(239, 68, 68, 0.12)";
        statusPill.style.borderColor = "rgba(239, 68, 68, 0.35)";
      }
      if (statusText) {
        statusText.innerHTML = `🔒 <b>Public Showcase Mode</b> &bull; Clinical Suite Gated`;
        statusText.style.color = "#F87171";
      }
      if (lockBtn) lockBtn.style.display = "none";
      if (verifyBtn) verifyBtn.style.display = "inline-flex";
    }
  }
};

function createIdCardSvg(type, name, regId, authority, headerColor) {
  return `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="500" height="300" viewBox="0 0 500 300">
    <rect width="500" height="300" rx="16" fill="#0f172a" stroke="#334155" stroke-width="2"/>
    <!-- Top Header Ribbon -->
    <rect width="500" height="60" rx="16" fill="${headerColor}"/>
    <rect y="44" width="500" height="16" fill="${headerColor}"/>
    <text x="250" y="32" font-family="'Inter', sans-serif" font-size="14" font-weight="800" fill="#ffffff" text-anchor="middle" letter-spacing="1.5">GOVERNMENT HEALTH SERVICE CARD</text>
    <text x="250" y="50" font-family="'Inter', sans-serif" font-size="11" font-weight="600" fill="#e0f2fe" text-anchor="middle">${authority.toUpperCase()}</text>
    
    <!-- Photo Container -->
    <rect x="30" y="80" width="100" height="120" rx="8" fill="#1e293b" stroke="#475569" stroke-width="2"/>
    <circle cx="80" cy="125" r="28" fill="#64748b"/>
    <ellipse cx="80" cy="180" rx="40" ry="25" fill="#475569"/>
    <rect x="30" y="210" width="100" height="24" rx="4" fill="${headerColor}" fill-opacity="0.2"/>
    <text x="80" y="226" font-family="monospace" font-size="11" font-weight="700" fill="${headerColor}" text-anchor="middle">${type}</text>

    <!-- Details Column -->
    <text x="150" y="105" font-family="'Inter', sans-serif" font-size="12" font-weight="700" fill="#94a3b8">HOLDER NAME:</text>
    <text x="150" y="125" font-family="'Inter', sans-serif" font-size="16" font-weight="800" fill="#f8fafc">${name}</text>

    <text x="150" y="155" font-family="'Inter', sans-serif" font-size="11" font-weight="700" fill="#94a3b8">OFFICIAL REGISTRATION ID:</text>
    <text x="150" y="175" font-family="monospace" font-size="15" font-weight="800" fill="#38bdf8">${regId}</text>

    <text x="150" y="205" font-family="'Inter', sans-serif" font-size="11" font-weight="700" fill="#94a3b8">ABDM HPR STATUS: <tspan fill="#10b981">VERIFIED ACTIVE</tspan></text>
    <text x="150" y="225" font-family="'Inter', sans-serif" font-size="10" fill="#64748b">Compliant with DISHA 2026 &amp; National Health Mission</text>

    <!-- Simulated Hologram & Barcode -->
    <rect x="390" y="90" width="80" height="80" rx="8" fill="#0284c7" fill-opacity="0.15" stroke="#38bdf8" stroke-dasharray="4"/>
    <text x="430" y="135" font-family="monospace" font-size="9" fill="#38bdf8" text-anchor="middle">GOVT SEAL</text>
    
    <!-- Barcode Strip -->
    <rect x="30" y="255" width="440" height="28" fill="#020617" rx="4"/>
    <text x="250" y="274" font-family="monospace" font-size="13" letter-spacing="4" fill="#94a3b8" text-anchor="middle">||| | | |||| | ||| |||| | || | |||</text>
  </svg>`;
}

document.addEventListener("DOMContentLoaded", () => {
  PractitionerGate.init();
});
