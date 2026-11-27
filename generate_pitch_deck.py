"""
SwasthyaVaani - Pitch Deck PDF Generator (Optimized 3-Page Layout)
Generates high-density Pitch Deck PDF for Scaler x Wispr Flow Round 2.
Strictly covers the 4 required areas:
1. Problem & Solution
2. Who It Is For (Target Users & Market Size)
3. What It Depends On (Voice tools, AI models, Fallbacks & Offline Resilience)
4. Launch Plan & Go-To-Market
"""

from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak, HRFlowable
)
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.pdfgen import canvas

class NumberedCanvas(canvas.Canvas):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self._saved_page_states = []

    def showPage(self):
        self._saved_page_states.append(dict(self.__dict__))
        self._startPage()

    def save(self):
        num_pages = len(self._saved_page_states)
        for state in self._saved_page_states:
            self.__dict__.update(state)
            self.draw_page_number(num_pages)
            super().showPage()
        super().save()

    def draw_page_number(self, page_count):
        self.saveState()
        self.setFont("Helvetica", 8.5)
        self.setFillColor(colors.HexColor("#64748b"))
        self.drawString(48, 28, "SwasthyaVaani | Scaler x Wispr Flow Hackathon 2026 | Healthcare Access")
        page_str = f"Page {self._pageNumber} of {page_count}"
        self.drawRightString(612 - 48, 28, page_str)
        self.setStrokeColor(colors.HexColor("#cbd5e1"))
        self.setLineWidth(0.5)
        self.line(48, 38, 612 - 48, 38)
        self.restoreState()

def build_pdf(filename="SwasthyaVaani_Pitch_Deck.pdf"):
    doc = SimpleDocTemplate(
        filename,
        pagesize=letter,
        leftMargin=48,
        rightMargin=48,
        topMargin=44,
        bottomMargin=48
    )

    styles = getSampleStyleSheet()

    title_style = ParagraphStyle(
        'DocTitle',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=20,
        leading=24,
        textColor=colors.HexColor("#0f172a"),
        spaceAfter=2
    )
    subtitle_style = ParagraphStyle(
        'DocSubtitle',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=10.5,
        leading=14,
        textColor=colors.HexColor("#059669"),
        spaceAfter=8
    )
    h1_style = ParagraphStyle(
        'SectionH1',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=12.5,
        leading=16,
        textColor=colors.HexColor("#1e293b"),
        spaceBefore=8,
        spaceAfter=4,
        keepWithNext=True
    )
    h2_style = ParagraphStyle(
        'SectionH2',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=10,
        leading=13,
        textColor=colors.HexColor("#0f766e"),
        spaceBefore=4,
        spaceAfter=2,
        keepWithNext=True
    )
    body_style = ParagraphStyle(
        'BodyDark',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=8.8,
        leading=12.4,
        textColor=colors.HexColor("#334155"),
        spaceAfter=4
    )
    bullet_style = ParagraphStyle(
        'BulletDark',
        parent=body_style,
        leftIndent=12,
        firstLineIndent=-8,
        spaceAfter=3
    )

    story = []

    # ==================== PAGE 1 ====================
    story.append(Paragraph("SWASTHYAVAANI", title_style))
    story.append(Paragraph("India's First Voice-Directed Multimodal Pediatric Triage Terminal for Rural Bharat", subtitle_style))
    story.append(HRFlowable(width="100%", thickness=1.2, color=colors.HexColor("#059669"), spaceBefore=0, spaceAfter=8))

    meta_data = [
        [
            Paragraph("<b>Hackathon:</b> Scaler × Wispr Flow", body_style),
            Paragraph("<b>Theme:</b> Healthcare Access", body_style),
            Paragraph("<b>Users:</b> 1.4M ASHA / ANMs", body_style)
        ],
        [
            Paragraph("<b>Co-Founders:</b> Sidharth Unni, Karthikeya Chowdary, Kashinadh Nair", body_style),
            Paragraph("<b>Zero Secret Keys:</b> Ready Out-of-Box", body_style),
            Paragraph("<b>National Stack:</b> ABDM FHIR R4", body_style)
        ]
    ]
    t_meta = Table(meta_data, colWidths=[172, 172, 172])
    t_meta.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor("#f8fafc")),
        ('BOX', (0,0), (-1,-1), 0.5, colors.HexColor("#cbd5e1")),
        ('INNERGRID', (0,0), (-1,-1), 0.5, colors.HexColor("#e2e8f0")),
        ('TOPPADDING', (0,0), (-1,-1), 4),
        ('BOTTOMPADDING', (0,0), (-1,-1), 4),
        ('LEFTPADDING', (0,0), (-1,-1), 6),
        ('RIGHTPADDING', (0,0), (-1,-1), 6),
    ]))
    story.append(t_meta)
    story.append(Spacer(1, 8))

    # SECTION 1: Problem and Solution
    story.append(Paragraph("1. Problem and Solution", h1_style))
    story.append(Paragraph(
        "<b>The Problem:</b> In rural India, preventable conditions—such as Severe Acute Malnutrition (SAM), "
        "acute anemia, and febrile infections—account for over 60% of under-5 child mortality. Over 1.4 million ASHA workers and "
        "200,000 Auxiliary Nurse Midwives (ANMs) conduct door-to-door checkups across 250,000 Gram Panchayats. They face an acute bottleneck: "
        "frontline workers cannot type complex English EHR records on mobile screens while physically examining a crying infant. "
        "Furthermore, interpreting subtle palpebral pallor or measuring arm circumference in dim village huts leads to severe diagnostic error. "
        "Emergency cases are referred too late, and health records remain trapped in un-synchronized paper registers.",
        body_style
    ))
    story.append(Paragraph(
        "<b>The Solution:</b> SwasthyaVaani is an interactive, voice-directed diagnostic terminal designed for frontline health workers. "
        "It eliminates touchscreen typing entirely by establishing a closed-loop conversational workflow:",
        body_style
    ))
    story.append(Paragraph("• <b>Hands-Free Spoken Intake:</b> The worker speaks symptoms in their regional mother tongue (Hindi, Tamil, Marathi, Bengali, Hinglish). Wispr Flow strips ambient background noise and hesitation fillers, structuring speech into clinical entities in real time.", bullet_style))
    story.append(Paragraph("• <b>Voice-Directed Optical Examination:</b> Rather than passive forms, the AI clinical agent actively tells the worker which body part to examine based on spoken symptoms (e.g., <i>'Symptoms suggest acute malnutrition and anemia: please scan the inner lower eyelid and mid-upper arm'</i>).", bullet_style))
    story.append(Paragraph("• <b>Computer Vision Verification:</b> The worker aims a certified digital medical scanner probe or smartphone camera at the instructed area. The on-device CV engine quantifies conjunctival pallor (erythema index), reads MUAC tape color bands (<115mm Red Zone), or detects Rapid Diagnostic Test (RDT) lines.", bullet_style))
    story.append(Paragraph("• <b>Instant Protocol Triage & ABDM Dispatch:</b> The system fuses verified visual biomarkers with spoken symptoms, executes WHO/ICMR IMNCI protocol decision trees, dictates immediate life-saving actions via earpiece, triggers 108 emergency ambulance dispatch, and auto-generates an official Ayushman Bharat Digital Mission (ABDM) FHIR R4 record.", bullet_style))

    story.append(PageBreak())

    # ==================== PAGE 2 ====================
    # SECTION 2: Who It Is For
    story.append(Paragraph("2. Who It Is For (Target Users & Market Size)", h1_style))
    story.append(Paragraph(
        "SwasthyaVaani directly serves the frontline backbone of India's rural healthcare delivery system:",
        body_style
    ))

    user_table_data = [
        [Paragraph("<b>User Group</b>", body_style), Paragraph("<b>Population Size</b>", body_style), Paragraph("<b>Direct Value Delivered</b>", body_style)],
        [
            Paragraph("<b>ASHA & ANM Workers</b>", body_style),
            Paragraph("1.6 Million frontline personnel across 250,000 Panchayats", body_style),
            Paragraph("Eliminates 2 hours of daily manual register copying; provides real-time clinical confidence during home visits.", body_style)
        ],
        [
            Paragraph("<b>Rural Children (&lt; 6 yrs)</b>", body_style),
            Paragraph("120+ Million children in rural & tribal India", body_style),
            Paragraph("Guarantees early detection of Severe Acute Malnutrition and acute anemia within the critical 72-hour survival window.", body_style)
        ],
        [
            Paragraph("<b>PHC Medical Officers</b>", body_style),
            Paragraph("25,000 Primary Health Centres & Community Health Centres", body_style),
            Paragraph("Receives pre-triaged emergency referrals with high-resolution visual evidence and ABDM electronic health history.", body_style)
        ]
    ]
    t_users = Table(user_table_data, colWidths=[120, 160, 236])
    t_users.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor("#e2e8f0")),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor("#cbd5e1")),
        ('TOPPADDING', (0,0), (-1,-1), 5),
        ('BOTTOMPADDING', (0,0), (-1,-1), 5),
        ('LEFTPADDING', (0,0), (-1,-1), 6),
        ('RIGHTPADDING', (0,0), (-1,-1), 6),
    ]))
    story.append(t_users)
    story.append(Spacer(1, 8))

    story.append(Paragraph(
        "<b>Total Addressable Market (TAM):</b> The Indian digital health ecosystem is projected to reach <b>USD 21+ Billion by 2028</b>. "
        "With 250,000 Gram Panchayats and 150,000 Ayushman Arogya Mandirs (Health & Wellness Centres), SwasthyaVaani captures an institutional "
        "B2G and B2B SaaS market of <b>INR 450 Crores (USD 54M) Annual Recurring Revenue</b> based on a ₹1,500/Panchayat/month cluster license.",
        body_style
    ))
    story.append(Spacer(1, 6))

    # SECTION 3: What It Depends On
    story.append(Paragraph("3. What It Depends On (Voice Tools, AI Models & Fallback Architecture)", h1_style))
    story.append(Paragraph(
        "SwasthyaVaani is architected for extreme field resilience in low-resource environments. The system relies on three core technological layers, "
        "each protected by strict offline fallbacks and deterministic fail-safes:",
        body_style
    ))

    dep_table_data = [
        [Paragraph("<b>Component Layer</b>", body_style), Paragraph("<b>Primary Technology</b>", body_style), Paragraph("<b>What Happens If It Stops / Disconnects (Fallback)</b>", body_style)],
        [
            Paragraph("<b>Voice-to-Intent</b>", body_style),
            Paragraph("Wispr Flow Multilingual Speech API", body_style),
            Paragraph("<b>Offline Edge Fallback:</b> Local phonetic acoustic parser trained on Indian regional dialects. If network latency exceeds 800ms, the app falls back to local on-device speech models or structured vocal prompt confirmation.", body_style)
        ],
        [
            Paragraph("<b>Computer Vision</b>", body_style),
            Paragraph("On-Device TFLite / PyTorch Optical Segmentation", body_style),
            Paragraph("<b>Zero-Cloud Dependency:</b> All image processing (erythema index, MUAC tape color segmentation, RDT line intensity) runs 100% locally on the device CPU/NPU. Operates with zero internet.", body_style)
        ],
        [
            Paragraph("<b>Clinical Triage</b>", body_style),
            Paragraph("WHO / ICMR IMNCI Rule Engine + Clinical LLM", body_style),
            Paragraph("<b>Deterministic Safety Guardrail:</b> Even if the LLM is unreachable, the hardcoded, certified WHO/ICMR IMNCI algorithmic rule matrix evaluates all clinical danger signs deterministically. Never hallucinates medical dosages.", body_style)
        ],
        [
            Paragraph("<b>EHR Records</b>", body_style),
            Paragraph("Ayushman Bharat (ABDM) FHIR Gateway", body_style),
            Paragraph("<b>Offline SQLite Spooling:</b> Records are encrypted and stored in local device SQLite storage, automatically syncing with ABDM servers once the health worker reconnects to cellular data.", body_style)
        ]
    ]
    t_deps = Table(dep_table_data, colWidths=[105, 145, 266])
    t_deps.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor("#e2e8f0")),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor("#cbd5e1")),
        ('TOPPADDING', (0,0), (-1,-1), 4),
        ('BOTTOMPADDING', (0,0), (-1,-1), 4),
        ('LEFTPADDING', (0,0), (-1,-1), 6),
        ('RIGHTPADDING', (0,0), (-1,-1), 6),
    ]))
    story.append(t_deps)

    story.append(PageBreak())

    # ==================== PAGE 3 ====================
    # SECTION 4: Launch Plan & Go-To-Market
    story.append(Paragraph("4. Launch Plan & Go-To-Market (Scaling Across Bharat)", h1_style))
    story.append(Paragraph(
        "Rather than burdening individual workers with personal device costs, SwasthyaVaani deploys a proven <b>Panchayat Hub-and-Spoke Model</b>:",
        body_style
    ))

    story.append(Paragraph(
        "• <b>Phase 1: Pilot Cluster Rollout (Months 1–4):</b> Deploy 300 shared diagnostic kits across 100 Gram Panchayats in high-burden malnutrition districts "
        "(e.g., Kolar in Karnataka and Dahod in Gujarat) in partnership with State Rural Health Missions. Benchmark diagnostic concordance against senior district pediatricians.",
        bullet_style
    ))
    story.append(Paragraph(
        "• <b>Phase 2: B2G & B2B Telehealth Partnerships (Months 5–10):</b> Integrate directly with the Ayushman Bharat Digital Mission (ABDM) registry "
        "and partner with leading rural healthcare foundations (Piramal Swasthya, Tata Trusts, Apollo Telehealth, and Narayana Health) for institutional procurement.",
        bullet_style
    ))
    story.append(Paragraph(
        "• <b>Phase 3: State-Wide Scale & Hardware Standardization (Months 11–18):</b> Scale to 25,000 Panchayats. Standardize universal Bluetooth/USB-C "
        "interfaces for any CDSCO-certified digital medical scanner probe, achieving INR 450 Crores ARR while dramatically curbing rural under-5 child mortality.",
        bullet_style
    ))
    story.append(Spacer(1, 10))

    # Scaler Build Checklist Box
    checklist_data = [
        [Paragraph("<b>Scaler × Wispr Flow Build Compliance Checklist</b>", h2_style)],
        [Paragraph("✓ <b>Voice-First Core:</b> Spoken regional dialect intake with Wispr Flow filler suppression.", body_style)],
        [Paragraph("✓ <b>Computer Vision Innovation:</b> Voice-directed optical scan verifying pallor, MUAC, and RDT strips.", body_style)],
        [Paragraph("✓ <b>Zero Secret Keys Required:</b> Starts out-of-the-box with 1 command (<code>docker compose up</code>) and built-in clinical scenarios.", body_style)],
        [Paragraph("✓ <b>High-Impact Business TAM:</b> INR 450 Crores ARR across 250,000 Panchayats covering 120M children.", body_style)]
    ]
    t_check = Table(checklist_data, colWidths=[516])
    t_check.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor("#ecfdf5")),
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor("#059669")),
        ('TOPPADDING', (0,0), (-1,-1), 5),
        ('BOTTOMPADDING', (0,0), (-1,-1), 5),
        ('LEFTPADDING', (0,0), (-1,-1), 10),
        ('RIGHTPADDING', (0,0), (-1,-1), 10),
    ]))
    story.append(t_check)

    doc.build(story, canvasmaker=NumberedCanvas)
    print(f"✓ Pitch Deck PDF successfully built: {filename}")

if __name__ == "__main__":
    build_pdf()
