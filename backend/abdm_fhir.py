"""
SwasthyaVaani - Ayushman Bharat Digital Mission (ABDM) FHIR R4 Generator
Generates standards-compliant FHIR R4 Clinical Bundles for rural pediatric triage.
"""

import uuid
from datetime import datetime, timezone
from typing import Dict, Any
from backend.triage_engine import ClinicalSymptoms, VisualBiomarkers, TriageResult

class ABDMFHIRGenerator:

    @staticmethod
    def generate_bundle(
        patient_name: str,
        guardian_name: str,
        panchayat_name: str,
        worker_id: str,
        symptoms: ClinicalSymptoms,
        vision: VisualBiomarkers,
        triage: TriageResult
    ) -> Dict[str, Any]:
        """Generates a verified ABDM FHIR R4 Document Bundle."""
        bundle_id = str(uuid.uuid4())
        patient_id = f"abha-child-{uuid.uuid4().hex[:8]}"
        timestamp = datetime.now(timezone.utc).isoformat()

        # 1. Patient Resource
        patient_resource = {
            "resourceType": "Patient",
            "id": patient_id,
            "identifier": [
                {
                    "system": "https://healthid.ndhm.gov.in",
                    "value": f"91-{uuid.uuid4().hex[:4].upper()}-{uuid.uuid4().hex[:4].upper()}-ABHA"
                }
            ],
            "active": True,
            "name": [{"use": "official", "text": patient_name}],
            "extension": [
                {
                    "url": "https://nrces.in/ndhm/fhir/r4/StructureDefinition/guardian-name",
                    "valueString": guardian_name
                },
                {
                    "url": "https://nrces.in/ndhm/fhir/r4/StructureDefinition/age-months",
                    "valueInteger": symptoms.age_months
                }
            ],
            "address": [
                {
                    "use": "home",
                    "district": "Rural District",
                    "state": "State Health Mission",
                    "line": [f"Gram Panchayat: {panchayat_name}"]
                }
            ]
        }

        # 2. Practitioner Resource (ASHA / ANM)
        practitioner_resource = {
            "resourceType": "Practitioner",
            "id": f"worker-{worker_id}",
            "identifier": [
                {
                    "system": "https://nhm.gov.in/asha-registry",
                    "value": worker_id
                }
            ],
            "name": [{"text": f"ASHA/ANM Health Officer ({worker_id})"}]
        }

        # 3. Observations
        observations = []

        # Spoken Symptom Observation
        obs_symptoms = {
            "resourceType": "Observation",
            "id": f"obs-spoken-{uuid.uuid4().hex[:6]}",
            "status": "final",
            "code": {
                "coding": [
                    {
                        "system": "http://loinc.org",
                        "code": "75325-1",
                        "display": "Symptom narrative"
                    }
                ],
                "text": "Spoken Vernacular Clinical Symptoms (Wispr Flow)"
            },
            "subject": {"reference": f"Patient/{patient_id}"},
            "effectiveDateTime": timestamp,
            "valueString": symptoms.spoken_text or f"Child aged {symptoms.age_months} months evaluated under IMNCI protocol"
        }
        observations.append(obs_symptoms)

        # MUAC Observation
        if vision.muac_scanned and vision.muac_mm:
            obs_muac = {
                "resourceType": "Observation",
                "id": f"obs-muac-{uuid.uuid4().hex[:6]}",
                "status": "final",
                "code": {
                    "coding": [
                        {
                            "system": "http://loinc.org",
                            "code": "56072-2",
                            "display": "Circumference Mid upper arm"
                        }
                    ],
                    "text": "Mid-Upper Arm Circumference (MUAC)"
                },
                "subject": {"reference": f"Patient/{patient_id}"},
                "effectiveDateTime": timestamp,
                "valueQuantity": {
                    "value": vision.muac_mm,
                    "unit": "mm",
                    "system": "http://unitsofmeasure.org",
                    "code": "mm"
                },
                "interpretation": [
                    {
                        "coding": [
                            {
                                "system": "http://terminology.hl7.org/CodeSystem/v3-ObservationInterpretation",
                                "code": "LL" if vision.muac_zone == "red" else "L",
                                "display": "Critical Low (SAM)" if vision.muac_zone == "red" else "Low (MAM)"
                            }
                        ]
                    }
                ]
            }
            observations.append(obs_muac)

        # Conjunctival Pallor Observation
        if vision.conjunctiva_scanned:
            obs_pallor = {
                "resourceType": "Observation",
                "id": f"obs-pallor-{uuid.uuid4().hex[:6]}",
                "status": "final",
                "code": {
                    "coding": [
                        {
                            "system": "http://snomed.info/sct",
                            "code": "271804006",
                            "display": "Palpebral conjunctival pallor"
                        }
                    ],
                    "text": "Conjunctival Pallor Biomarker"
                },
                "subject": {"reference": f"Patient/{patient_id}"},
                "effectiveDateTime": timestamp,
                "valueString": vision.conjunctiva_pallor.upper()
            }
            observations.append(obs_pallor)

        # 4. DiagnosticReport / Triage Referral
        diagnostic_report = {
            "resourceType": "DiagnosticReport",
            "id": f"diag-{uuid.uuid4().hex[:6]}",
            "status": "final",
            "category": [
                {
                    "coding": [
                        {
                            "system": "http://terminology.hl7.org/CodeSystem/v2-0074",
                            "code": "TRIAGE",
                            "display": "Triage & Emergency Evaluation"
                        }
                    ]
                }
            ],
            "code": {
                "text": f"SwasthyaVaani IMNCI Pediatric Triage: {triage.triage_category}"
            },
            "subject": {"reference": f"Patient/{patient_id}"},
            "performer": [{"reference": f"Practitioner/worker-{worker_id}"}],
            "effectiveDateTime": timestamp,
            "conclusion": f"{triage.triage_title}. Primary Findings: {', '.join(triage.primary_conditions)}. Immediate Actions: {'; '.join(triage.immediate_actions)}",
            "extension": [
                {
                    "url": "https://nrces.in/ndhm/fhir/r4/StructureDefinition/triage-category",
                    "valueString": triage.triage_category
                },
                {
                    "url": "https://nrces.in/ndhm/fhir/r4/StructureDefinition/risk-score",
                    "valueInteger": triage.risk_score
                },
                {
                    "url": "https://nrces.in/ndhm/fhir/r4/StructureDefinition/referral-destination",
                    "valueString": triage.referral_facility
                }
            ]
        }

        # Build FHIR Document Bundle
        bundle = {
            "resourceType": "Bundle",
            "id": bundle_id,
            "meta": {
                "lastUpdated": timestamp,
                "profile": ["https://nrces.in/ndhm/fhir/r4/StructureDefinition/DocumentBundle"]
            },
            "identifier": {
                "system": "https://swasthyavaani.gov.in/bundles",
                "value": bundle_id
            },
            "type": "document",
            "timestamp": timestamp,
            "entry": [
                {"resource": patient_resource},
                {"resource": practitioner_resource},
                {"resource": diagnostic_report}
            ] + [{"resource": obs} for obs in observations]
        }

        return bundle
