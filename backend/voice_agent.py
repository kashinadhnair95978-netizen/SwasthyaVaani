"""
SwasthyaVaani - Wispr Flow Voice Agent & Entity Extraction Engine
Handles:
1. Speech-to-Intent normalization from vernacular/Hinglish audio.
2. Clinical entity recognition (symptom duration, danger signs, age).
3. Conversational dialogue state management (prompting specific body scans).
"""

import re
import os
import requests
from typing import Dict, Any, Tuple
from backend.triage_engine import ClinicalSymptoms

class VoiceAgent:
    WISPR_FLOW_API_URL = os.getenv("WISPR_FLOW_API_URL", "https://api.wisprflow.ai/v1/transcribe")
    WISPR_API_KEY = os.getenv("WISPR_API_KEY", "")

    # Common Indian vernacular fillers to remove
    FILLERS = [
        r"\bum+\b", r"\buh+\b", r"\baah+\b", r"\blike\b", r"\byou know\b",
        r"\bmatlab\b", r"\bwoh kya hai\b", r"\barey\b", r"\byaani\b", r"\btoh\b"
    ]

    @classmethod
    def clean_filler_words(cls, text: str) -> str:
        """Strips conversational hesitation and fillers from transcript."""
        cleaned = text
        for pattern in cls.FILLERS:
            cleaned = re.sub(pattern, " ", cleaned, flags=re.IGNORECASE)
        cleaned = re.sub(r"\s+", " ", cleaned).strip()
        return cleaned

    @classmethod
    def parse_spoken_clinical_entities(cls, spoken_text: str) -> Tuple[ClinicalSymptoms, Dict[str, Any]]:
        """
        Parses raw vernacular speech into structured clinical entities.
        Supports Hindi, Hinglish, and English clinical terminology.
        """
        cleaned = cls.clean_filler_words(spoken_text)
        text_lower = cleaned.lower()

        symptoms = ClinicalSymptoms(spoken_text=cleaned)

        # 1. Age extraction (e.g., "14 mahine", "14 months", "2 saal", "2 years")
        age_months = 14  # Default typical under-5 toddler
        m_match = re.search(r"(\d+)\s*(mahine|mahina|months|month|mo)", text_lower)
        if m_match:
            age_months = int(m_match.group(1))
        else:
            y_match = re.search(r"(\d+)\s*(saal|varsh|years|year|yr)", text_lower)
            if y_match:
                age_months = int(y_match.group(1)) * 12
        symptoms.age_months = age_months

        # 2. Fever extraction
        fever_detected = bool(re.search(r"\b(bukhar|fever|tap|garam)\b", text_lower))
        if fever_detected:
            f_days = 2
            d_match = re.search(r"(\d+)\s*(din|days|day)", text_lower)
            if d_match:
                f_days = int(d_match.group(1))
            elif "teen" in text_lower or "three" in text_lower:
                f_days = 3
            elif "chaar" in text_lower or "four" in text_lower:
                f_days = 4
            elif "paanch" in text_lower or "five" in text_lower:
                f_days = 5
            elif "ek hafta" in text_lower or "one week" in text_lower:
                f_days = 7
            symptoms.fever_days = f_days

        # 3. Malnutrition / Edema / Feeding issues
        if re.search(r"\b(soojan|swelling|edema|pao me soojan|pairo me soojan|swollen)\b", text_lower):
            symptoms.bilateral_pedal_edema = True

        if re.search(r"\b(doodh nahi|khana nahi|unable to drink|cannot drink|not feeding|bhukh nahi)\b", text_lower):
            symptoms.unable_to_drink = True

        if re.search(r"\b(ulti|vomit|vomiting everything|sab ulti)\b", text_lower):
            symptoms.vomiting_everything = True

        # 4. Neurological Danger Signs
        if re.search(r"\b(jhatke|daura|convulsion|convulsions|fit|seizure)\b", text_lower):
            symptoms.convulsions = True

        if re.search(r"\b(susti|hosh nahi|unconscious|lethargic|behosh|dull|not waking)\b", text_lower):
            symptoms.lethargic_unconscious = True

        # 5. Respiratory symptoms
        if re.search(r"\b(khansi|cough|khasi)\b", text_lower):
            symptoms.cough_days = 3

        if re.search(r"\b(tez saans|fast breathing|saans foolna|gasping|rapid breathing)\b", text_lower):
            symptoms.fast_breathing = True

        if re.search(r"\b(pait kheenchna|pasli chalna|chest indrawing|retraction)\b", text_lower):
            symptoms.chest_indrawing = True

        # 6. Next Voice Directive for the Health Worker
        next_actions = []
        if symptoms.bilateral_pedal_edema or symptoms.unable_to_drink or symptoms.fever_days > 0:
            next_actions.append("scan_eyelid_pallor")
            next_actions.append("scan_muac_tape")
            voice_directive = (
                "लक्षणों के आधार पर: कृपया बच्चे की निचली पलक (Conjunctiva) स्कैन करें "
                "और बांह का फीता (MUAC Tape) कैमरे के सामने लाएं।"
            )
            voice_directive_en = (
                "Based on spoken symptoms: Please scan the child's lower inner eyelid for anemia, "
                "and align the Mid-Upper Arm Circumference (MUAC) tape."
            )
        elif fever_detected:
            next_actions.append("scan_rdt_cassette")
            voice_directive = "तेज बुखार के लक्षण हैं। कृपया मलेरिया RDT टेस्ट स्ट्रिप को कैमरे से स्कैन करें।"
            voice_directive_en = "Acute fever reported. Please scan the Malaria RDT test strip."
        else:
            next_actions.append("scan_general_vitals")
            voice_directive = "कृपया डिजिटल थर्मामीटर या बीपी मॉनिटर की स्क्रीन स्कैन करें।"
            voice_directive_en = "Please scan the digital vitals monitor screen."

        intent_metadata = {
            "cleaned_transcript": cleaned,
            "detected_age_months": age_months,
            "extracted_symptoms": {
                "fever_days": symptoms.fever_days,
                "unable_to_drink": symptoms.unable_to_drink,
                "pedal_edema": symptoms.bilateral_pedal_edema,
                "vomiting": symptoms.vomiting_everything,
                "convulsions": symptoms.convulsions,
                "lethargy": symptoms.lethargic_unconscious,
                "fast_breathing": symptoms.fast_breathing,
                "chest_indrawing": symptoms.chest_indrawing
            },
            "recommended_scans": next_actions,
            "spoken_agent_directive_hi": voice_directive,
            "spoken_agent_directive_en": voice_directive_en
        }

        return symptoms, intent_metadata
