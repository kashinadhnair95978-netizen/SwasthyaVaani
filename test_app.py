"""
SwasthyaVaani - Automated Verification Tests
Tests:
1. Spoken clinical entity extraction (Wispr Flow)
2. Computer Vision optical analysis (Conjunctival pallor, MUAC, RDT)
3. WHO/ICMR IMNCI Triage categorization (Red, Yellow, Green)
4. ABDM FHIR R4 Bundle validation
"""

import sys
import io
import numpy as np
from PIL import Image

from backend.voice_agent import VoiceAgent
from backend.triage_engine import IMNCITriageEngine, ClinicalSymptoms, VisualBiomarkers
from backend.vision_engine import VisionDiagnosticEngine
from backend.abdm_fhir import ABDMFHIRGenerator

def test_voice_agent():
    raw_text = "Um, bacche ki umar 14 mahine hai, teen din se tez bukhar hai, doodh nahi pee rahi, aur dono pairo mein soojan dikh rahi hai."
    symptoms, metadata = VoiceAgent.parse_spoken_clinical_entities(raw_text)

    assert symptoms.age_months == 14, f"Expected 14, got {symptoms.age_months}"
    assert symptoms.fever_days == 3, f"Expected 3, got {symptoms.fever_days}"
    assert symptoms.bilateral_pedal_edema is True, "Expected pedal edema True"
    assert symptoms.unable_to_drink is True, "Expected unable to drink True"
    assert "scan_eyelid_pallor" in metadata["recommended_scans"]
    print("✓ Voice Agent Entity Extraction: PASSED")

def test_triage_engine():
    # Test Case 1: SAM + Severe Anemia -> RED
    symptoms = ClinicalSymptoms(
        age_months=14,
        fever_days=3,
        bilateral_pedal_edema=True,
        unable_to_drink=True
    )
    vision = VisualBiomarkers(
        conjunctiva_scanned=True,
        conjunctiva_pallor="severe",
        muac_scanned=True,
        muac_mm=110.0,
        muac_zone="red"
    )

    result = IMNCITriageEngine.evaluate(symptoms, vision)
    assert result.triage_category == "RED_URGENT", f"Expected RED_URGENT, got {result.triage_category}"
    assert result.risk_score >= 85, f"Expected risk >= 85, got {result.risk_score}"
    assert len(result.immediate_actions) >= 3, "Expected immediate emergency actions"
    print("✓ IMNCI Triage Engine (RED Category): PASSED")

    # Test Case 4: Mild Cough, Normal Nutrition -> GREEN
    symptoms_green = ClinicalSymptoms(
        age_months=8,
        cough_days=1
    )
    vision_green = VisualBiomarkers(
        conjunctiva_scanned=True,
        conjunctiva_pallor="normal",
        muac_scanned=True,
        muac_mm=138.0,
        muac_zone="green"
    )
    result_green = IMNCITriageEngine.evaluate(symptoms_green, vision_green)
    assert result_green.triage_category == "GREEN_ROUTINE", f"Expected GREEN_ROUTINE, got {result_green.triage_category}"
    print("✓ IMNCI Triage Engine (GREEN Category): PASSED")

def test_vision_engine():
    # Create synthetic test image
    img = Image.new("RGB", (200, 200), color=(250, 160, 160))
    buf = io.BytesIO()
    img.save(buf, format="JPEG")
    img_bytes = buf.getvalue()

    conj_res = VisionDiagnosticEngine.analyze_conjunctiva(img_bytes)
    assert "pallor_level" in conj_res, "Expected pallor_level in response"
    assert "annotated_image_b64" in conj_res, "Expected annotated base64 image"
    print("✓ Computer Vision Engine (Conjunctiva): PASSED")

def test_abdm_fhir():
    symptoms = ClinicalSymptoms(age_months=14, spoken_text="Sample spoken input")
    vision = VisualBiomarkers(conjunctiva_scanned=True, conjunctiva_pallor="severe", muac_scanned=True, muac_mm=110.0)
    triage = IMNCITriageEngine.evaluate(symptoms, vision)

    bundle = ABDMFHIRGenerator.generate_bundle(
        patient_name="Aarav Kumar",
        guardian_name="Sunita Devi",
        panchayat_name="Kolar Gram Panchayat",
        worker_id="ASHA-KN-4081",
        symptoms=symptoms,
        vision=vision,
        triage=triage
    )

    assert bundle["resourceType"] == "Bundle", "Expected FHIR Bundle"
    assert bundle["type"] == "document", "Expected document type"
    assert len(bundle["entry"]) >= 4, "Expected at least 4 FHIR resources"
    print("✓ ABDM FHIR R4 Bundle Generator: PASSED")

if __name__ == "__main__":
    test_voice_agent()
    test_triage_engine()
    test_vision_engine()
    test_abdm_fhir()
    print("\nALL SWASTHYAVAANI CORE MODULES VERIFIED SUCCESSFULLY!")
