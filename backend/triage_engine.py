"""
SwasthyaVaani - Clinical Triage Protocol Engine
Implements WHO/ICMR Integrated Management of Neonatal and Childhood Illnesses (IMNCI)
for rural frontline health workers.
"""

from typing import Dict, List, Any, Optional
from pydantic import BaseModel, Field

class ClinicalSymptoms(BaseModel):
    age_months: int = Field(default=14, description="Child age in months (0-59)")
    spoken_text: str = Field(default="", description="Raw spoken transcript from Wispr Flow")
    fever_days: int = Field(default=0, description="Duration of fever in days")
    unable_to_drink: bool = Field(default=False, description="Inability to feed/drink")
    vomiting_everything: bool = Field(default=False, description="Vomiting all food/fluids")
    convulsions: bool = Field(default=False, description="History of convulsions during this illness")
    lethargic_unconscious: bool = Field(default=False, description="Abnormally sleepy or unresponsive")
    cough_days: int = Field(default=0, description="Duration of cough in days")
    fast_breathing: bool = Field(default=False, description="Respiratory rate elevated for age")
    chest_indrawing: bool = Field(default=False, description="Subcostal retraction observed")
    diarrhea_days: int = Field(default=0, description="Duration of loose stools in days")
    blood_in_stool: bool = Field(default=False, description="Visible blood in stool")
    bilateral_pedal_edema: bool = Field(default=False, description="Swelling of both feet")

class VisualBiomarkers(BaseModel):
    conjunctiva_scanned: bool = False
    conjunctiva_pallor: str = "normal"  # "normal", "moderate", "severe"
    pallor_confidence: float = 0.0
    muac_scanned: bool = False
    muac_mm: Optional[float] = None
    muac_zone: str = "green"  # "green" (>125mm), "yellow" (115-125mm), "red" (<115mm)
    facial_edema_detected: bool = False
    rdt_scanned: bool = False
    rdt_type: str = "none"  # "malaria_pf_pv", "glucose"
    rdt_result: str = "negative"

class TriageResult(BaseModel):
    triage_category: str  # "RED_URGENT", "YELLOW_PRIORITY", "GREEN_ROUTINE"
    triage_title: str
    primary_conditions: List[str]
    imnci_classifications: List[Dict[str, str]]
    immediate_actions: List[str]
    spoken_guidance_hindi: str
    spoken_guidance_english: str
    referral_facility: str
    emergency_contact: str = "108 Ambulance Dispatch / PHC Medical Officer"
    risk_score: int  # 0 to 100

class IMNCITriageEngine:
    @staticmethod
    def evaluate(symptoms: ClinicalSymptoms, vision: VisualBiomarkers) -> TriageResult:
        danger_signs = []
        conditions = []
        classifications = []
        actions = []
        risk_score = 10

        # 1. Check General Danger Signs (Immediate RED)
        if symptoms.unable_to_drink:
            danger_signs.append("Unable to drink or breastfeed")
        if symptoms.vomiting_everything:
            danger_signs.append("Vomiting everything")
        if symptoms.convulsions:
            danger_signs.append("History of convulsions")
        if symptoms.lethargic_unconscious:
            danger_signs.append("Lethargic or unconscious")

        # 2. Evaluate Malnutrition (Visual + Clinical)
        sam_confirmed = False
        mam_confirmed = False

        if symptoms.bilateral_pedal_edema:
            sam_confirmed = True
            conditions.append("Severe Acute Malnutrition (Bilateral Pedal Edema)")
            classifications.append({"category": "NUTRITION", "severity": "RED", "label": "Severe Malnutrition / Kwashiorkor"})
            risk_score += 40

        if vision.muac_scanned and vision.muac_mm is not None:
            if vision.muac_mm < 115 or vision.muac_zone == "red":
                sam_confirmed = True
                conditions.append(f"Severe Acute Malnutrition (MUAC {vision.muac_mm}mm < 115mm)")
                classifications.append({"category": "NUTRITION", "severity": "RED", "label": "SAM - Red Zone"})
                risk_score += 40
            elif vision.muac_mm <= 125 or vision.muac_zone == "yellow":
                mam_confirmed = True
                conditions.append(f"Moderate Acute Malnutrition (MUAC {vision.muac_mm}mm)")
                classifications.append({"category": "NUTRITION", "severity": "YELLOW", "label": "MAM - Yellow Zone"})
                risk_score += 20

        # 3. Evaluate Anemia (Visual Conjunctiva)
        if vision.conjunctiva_scanned:
            if vision.conjunctiva_pallor == "severe":
                conditions.append("Severe Anemia (Marked Conjunctival Pallor)")
                classifications.append({"category": "ANEMIA", "severity": "RED", "label": "Severe Anemia"})
                risk_score += 30
            elif vision.conjunctiva_pallor == "moderate":
                conditions.append("Moderate Anemia (Palpebral Pallor)")
                classifications.append({"category": "ANEMIA", "severity": "YELLOW", "label": "Moderate Anemia"})
                risk_score += 15

        # 4. Evaluate Respiratory Status
        if symptoms.cough_days > 0:
            if symptoms.chest_indrawing or symptoms.fast_breathing:
                conditions.append("Pneumonia / Severe Respiratory Distress")
                severity = "RED" if symptoms.chest_indrawing or danger_signs else "YELLOW"
                classifications.append({"category": "RESPIRATORY", "severity": severity, "label": "Severe Pneumonia" if severity == "RED" else "Pneumonia"})
                risk_score += 35 if severity == "RED" else 20

        # 5. Evaluate Febrile Illness & RDT
        if symptoms.fever_days > 0:
            if vision.rdt_scanned and "positive" in vision.rdt_result.lower():
                conditions.append(f"Confirmed {vision.rdt_type.upper()} ({vision.rdt_result})")
                classifications.append({"category": "FEVER_RDT", "severity": "RED" if danger_signs else "YELLOW", "label": f"{vision.rdt_type.upper()} Positive"})
                risk_score += 30
            elif symptoms.fever_days >= 7:
                conditions.append("Prolonged Fever (> 7 Days)")
                classifications.append({"category": "FEVER", "severity": "YELLOW", "label": "Fever > 7 Days"})
                risk_score += 20

        # Synthesize Triage Category
        has_red = any(c.get("severity") == "RED" for c in classifications) or len(danger_signs) > 0

        if has_red:
            triage_category = "RED_URGENT"
            triage_title = "CRITICAL: URGENT DISTRICT HOSPITAL REFERRAL"
            risk_score = min(max(risk_score, 85), 100)

            actions.append("Initiate 108 Emergency Ambulance Dispatch to District Hospital.")
            if sam_confirmed:
                actions.append("Administer first dose of Vitamin A (if not given in past 1 month).")
                actions.append("Offer 10% glucose water or breastmilk immediately to prevent fatal hypoglycemia.")
            if any("Pneumonia" in c for c in conditions):
                actions.append("Administer first dose of oral Amoxicillin prior to referral.")
            actions.append("Keep child warm using Kangaroo Mother Care (skin-to-skin contact) during transit.")
            actions.append("Notify Community Health Officer (CHO) and PHC Medical Officer via automated alert.")

            guidance_hindi = (
                "चेतावनी: बच्चे में गंभीर कुपोषण और एनीमिया के लक्षण हैं। "
                "तुरंत 108 एम्बुलेंस बुलाकर जिला अस्पताल रेफर करें। "
                "रास्ते में बच्चे को गर्म रखें और चीनी का पानी या माँ का दूध देते रहें।"
            )
            guidance_english = (
                "Critical Alert: Child exhibits Severe Acute Malnutrition with acute anemia. "
                "Initiate immediate referral to District Nutritional Rehabilitation Centre (NRC). "
                "Prevent hypoglycemia during transit with oral glucose or breastmilk."
            )
            referral = "District Hospital / First Referral Unit (FRU) - NRC Ward"

        elif any(c.get("severity") == "YELLOW" for c in classifications):
            triage_category = "YELLOW_PRIORITY"
            triage_title = "PRIORITY: PRIMARY HEALTH CENTRE (PHC) MEDICAL REVIEW"
            risk_score = min(max(risk_score, 45), 75)

            if mam_confirmed:
                actions.append("Enroll child in Anganwadi Supplementary Nutrition Programme (SNP).")
                actions.append("Provide maternal counseling on nutrient-dense local complementary foods.")
            actions.append("Dispense age-appropriate Iron-Folic Acid (IFA) pediatric syrup.")
            actions.append("Schedule 5-day follow-up visit by ASHA worker.")

            guidance_hindi = (
                "प्राथमिकता: बच्चे को मध्यम कुपोषण या संक्रमण है। "
                "आगामी 24 घंटे में प्राथमिक स्वास्थ्य केंद्र (PHC) डॉक्टर से जांच करवाएं "
                "और पोषण आहार शुरू करें।"
            )
            guidance_english = (
                "Priority: Child requires clinical review at the Primary Health Centre. "
                "Start supplementary nutrition and follow up within 5 days."
            )
            referral = "Primary Health Centre (PHC) / Community Health Centre (CHC)"

        else:
            triage_category = "GREEN_ROUTINE"
            triage_title = "STABLE: HOME CARE & ROUTINE MONITORING"
            risk_score = min(max(risk_score, 15), 35)

            actions.append("Advise mother on continuous exclusive/complementary breastfeeding.")
            actions.append("Ensure routine immunization schedule is up to date.")
            actions.append("Counsel family on danger signs: return immediately if fever spikes or feeding stops.")

            guidance_hindi = (
                "स्थिति सामान्य है। घर पर बच्चे की देखभाल जारी रखें, "
                "पूरा भोजन दें और टीकाकरण कार्ड की जांच करें।"
            )
            guidance_english = (
                "Condition stable. Counsel mother on routine feeding and hygiene. "
                "Monitor for danger signs."
            )
            referral = "Village Sub-Centre / Anganwadi Monthly Growth Monitoring"

        return TriageResult(
            triage_category=triage_category,
            triage_title=triage_title,
            primary_conditions=conditions if conditions else ["No Acute Life-Threatening Biomarkers Detected"],
            imnci_classifications=classifications,
            immediate_actions=actions,
            spoken_guidance_hindi=guidance_hindi,
            spoken_guidance_english=guidance_english,
            referral_facility=referral,
            risk_score=risk_score
        )
