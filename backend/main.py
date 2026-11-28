"""
SwasthyaVaani - Main FastAPI Application
Voice-First Multimodal Pediatric Diagnostic Terminal for Rural Bharat
"""

import os
import base64
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import HTMLResponse, JSONResponse
from pydantic import BaseModel
from typing import Dict, Any, Optional

from backend.triage_engine import IMNCITriageEngine, ClinicalSymptoms, VisualBiomarkers, TriageResult
from backend.vision_engine import VisionDiagnosticEngine
from backend.voice_agent import VoiceAgent
from backend.abdm_fhir import ABDMFHIRGenerator

app = FastAPI(
    title="SwasthyaVaani API",
    description="Voice-First Multimodal Pediatric Triage Terminal for Rural Bharat (Scaler x Wispr Flow)",
    version="1.0.0"
)

# Enable CORS for local testing and remote hosting
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Models
class VoiceProcessRequest(BaseModel):
    transcript: str
    language: str = "hi"
    worker_id: str = "ASHA-KN-7492"

class FullTriageRequest(BaseModel):
    patient_name: str = "Aarav Kumar"
    guardian_name: str = "Sunita Devi"
    panchayat_name: str = "Shivaji Nagar Gram Panchayat"
    worker_id: str = "ASHA-KN-7492"
    symptoms: ClinicalSymptoms
    vision: VisualBiomarkers

# 1. Health Endpoint
@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "app_name": "SwasthyaVaani",
        "version": "1.0.0",
        "engine": "Wispr Flow + PyTorch Vision + ABDM FHIR R4",
        "zero_secrets_ready": True,
        "mode": "Live Edge & Universal Offline Scribe"
    }


@app.get("/health")
def health_check_alias():
    return health_check()

# 2. Spoken Clinical Intake (Wispr Flow)
@app.post("/api/voice/process")
def process_voice_transcript(req: VoiceProcessRequest):
    symptoms, metadata = VoiceAgent.parse_spoken_clinical_entities(req.transcript)
    return {
        "status": "success",
        "worker_id": req.worker_id,
        "language": req.language,
        "symptoms": symptoms.model_dump(),
        "metadata": metadata
    }

# 3. Computer Vision Scanning Endpoint
@app.post("/api/vision/scan")
async def scan_medical_biomarker(
    scan_type: str = Form("conjunctiva"),  # "conjunctiva", "muac", "rdt"
    file: Optional[UploadFile] = File(None),
    base64_image: Optional[str] = Form(None)
):
    image_bytes = None
    if file:
        image_bytes = await file.read()
    elif base64_image:
        clean_b64 = base64_image.split(",")[-1]
        image_bytes = base64.b64decode(clean_b64)
    else:
        raise HTTPException(status_code=400, detail="No image file or base64 data provided.")

    if scan_type == "conjunctiva":
        result = VisionDiagnosticEngine.analyze_conjunctiva(image_bytes)
    elif scan_type == "muac":
        result = VisionDiagnosticEngine.analyze_muac(image_bytes)
    elif scan_type == "rdt":
        result = VisionDiagnosticEngine.analyze_rdt(image_bytes, test_type="malaria")
    else:
        raise HTTPException(status_code=400, detail=f"Unsupported scan type: {scan_type}")

    return {"status": "success", "result": result}

# 4. Full Multimodal Triage & ABDM FHIR Generation
@app.post("/api/triage/evaluate")
def evaluate_triage(req: FullTriageRequest):
    triage_result = IMNCITriageEngine.evaluate(req.symptoms, req.vision)
    fhir_bundle = ABDMFHIRGenerator.generate_bundle(
        patient_name=req.patient_name,
        guardian_name=req.guardian_name,
        panchayat_name=req.panchayat_name,
        worker_id=req.worker_id,
        symptoms=req.symptoms,
        vision=req.vision,
        triage=triage_result
    )

    return {
        "status": "success",
        "triage": triage_result.model_dump(),
        "abdm_fhir_bundle": fhir_bundle
    }

# 5. Pre-calibrated Authentic Indian Clinical Scenarios
@app.get("/api/scenarios")
def get_clinical_scenarios():
    return [
        {
            "id": "case_1_sam_anemia",
            "title": "Case 1: Severe Acute Malnutrition (SAM) + Severe Anemia (RED ALERT)",
            "child_name": "Gauri Sharma",
            "age_months": 14,
            "guardian": "Radha Sharma",
            "panchayat": "Kolar Gram Panchayat, Karnataka",
            "worker_id": "ASHA-KN-4081",
            "spoken_input": "Um, bacche ki umar 14 mahine hai, teen din se tez bukhar hai, doodh nahi pee rahi, aur dono pairo mein soojan dikh rahi hai.",
            "expected_vision": {
                "scan_type": "conjunctiva_and_muac",
                "conjunctiva_pallor": "severe",
                "muac_mm": 110.0,
                "muac_zone": "red"
            },
            "expected_triage": "RED_URGENT"
        },
        {
            "id": "case_2_mam_diarrhea",
            "title": "Case 2: Moderate Malnutrition (MAM) + Acute Diarrhea (YELLOW PRIORITY)",
            "child_name": "Arjun Patel",
            "age_months": 22,
            "guardian": "Meena Patel",
            "panchayat": "Dahod Gram Panchayat, Gujarat",
            "worker_id": "ASHA-GJ-8192",
            "spoken_input": "Matlab bacche ko do din se dast hai, kamzor dikh raha hai lekin pani pee raha hai.",
            "expected_vision": {
                "scan_type": "muac_tape",
                "conjunctiva_pallor": "normal",
                "muac_mm": 121.0,
                "muac_zone": "yellow"
            },
            "expected_triage": "YELLOW_PRIORITY"
        },
        {
            "id": "case_3_malaria_positive",
            "title": "Case 3: Febrile Child with Positive Falciparum Malaria RDT (RED ALERT)",
            "child_name": "Dipesh Soren",
            "age_months": 36,
            "guardian": "Sita Soren",
            "panchayat": "Ranchi Rural Sub-centre, Jharkhand",
            "worker_id": "ANM-JH-1044",
            "spoken_input": "Char din se kamp-kampi wala tez bukhar hai, susti zyada hai, ulti bhi kiya subah.",
            "expected_vision": {
                "scan_type": "rdt_strip",
                "rdt_type": "malaria",
                "rdt_result": "positive_pf",
                "conjunctiva_pallor": "moderate"
            },
            "expected_triage": "RED_URGENT"
        },
        {
            "id": "case_4_mild_coryza",
            "title": "Case 4: Mild Cough & Cold, Well-Nourished (GREEN ROUTINE)",
            "child_name": "Pooja Reddy",
            "age_months": 8,
            "guardian": "Kavitha Reddy",
            "panchayat": "Medak Gram Panchayat, Telangana",
            "worker_id": "ASHA-TS-3910",
            "spoken_input": "Bacche ko kal se thodi sardi aur khansi hai, doodh achhi tarah pee rahi hai, koi saans me takleef nahi hai.",
            "expected_vision": {
                "scan_type": "muac_tape",
                "conjunctiva_pallor": "normal",
                "muac_mm": 138.0,
                "muac_zone": "green"
            },
            "expected_triage": "GREEN_ROUTINE"
        }
    ]

# 6. Mount Static Directory
static_dir = os.path.join(os.path.dirname(__file__), "..", "static")
if os.path.exists(static_dir):
    app.mount("/static", StaticFiles(directory=static_dir), name="static")

    @app.get("/", response_class=HTMLResponse)
    def root_page():
        index_path = os.path.join(static_dir, "index.html")
        if os.path.exists(index_path):
            with open(index_path, "r", encoding="utf-8") as f:
                return f.read()
        return "<h1>SwasthyaVaani Terminal</h1>"

    # Serve CSS, JS, images and other site files from the site root so the
    # relative asset paths in index.html work when opened at http://localhost:8000/
    app.mount("/", StaticFiles(directory=static_dir, html=True), name="site")
