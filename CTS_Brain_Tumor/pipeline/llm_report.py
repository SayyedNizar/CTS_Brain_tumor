import json
import os

from groq import Groq


MODEL_NAME = "openai/gpt-oss-120b"


def _format_confidence(value):
    if value is None:
        return None

    return f"{float(value) * 100:.2f}%"


def _prepare_grounded_data(result):
    """
    Extract only verified outputs from the DL/XAI pipeline.

    The LLM receives structured model outputs only.
    It does not receive the MRI image and does not perform
    independent diagnosis.
    """

    validation = result.get(
        "brain_mri_validation",
        {}
    )

    screening = result.get(
        "tumor_screening",
        {}
    )

    probabilities = result.get(
        "probabilities"
    )

    return {

        "filename":
            result.get("filename"),

        "mri_validation": {

            "is_brain_mri":
                validation.get(
                    "is_brain_mri"
                ),

            "confidence":
                _format_confidence(
                    validation.get(
                        "confidence"
                    )
                ),

            "probabilities":
                validation.get(
                    "probabilities"
                )
        },

        "tumor_screening": {

            "tumor_detected":
                screening.get(
                    "tumor_detected"
                ),

            "confidence":
                _format_confidence(
                    screening.get(
                        "confidence"
                    )
                ),

            "probabilities":
                screening.get(
                    "probabilities"
                )
        },

        "classification": {

            "tumor_type":
                result.get(
                    "tumor_type"
                ),

            "confidence":
                _format_confidence(
                    result.get(
                        "confidence"
                    )
                ),

            "probabilities":
                probabilities
        },

        "segmentation": {

            "tumor_area_pixels":
                result.get(
                    "tumor_area_pixels"
                ),

            "tumor_area_percentage":
                result.get(
                    "tumor_area_percentage"
                ),

            "bounding_box":
                result.get(
                    "bbox"
                )
        },

        "xai": {

            "gradcam_available":
                "gradcam"
                in result.get(
                    "images",
                    {}
                ),

            "gradcam_heatmap_available":
                "gradcam_heatmap"
                in result.get(
                    "images",
                    {}
                )
        }
    }


def generate_llm_report(result):
    """
    Generate a contextual, grounded natural-language
    report from verified inference outputs.
    """

    if not isinstance(
        result,
        dict
    ):

        raise ValueError(
            "result must be a dictionary"
        )


    if result.get(
        "status"
    ) != "success":

        raise ValueError(
            "Cannot generate LLM report "
            "from unsuccessful inference result."
        )


    api_key = os.environ.get(
        "GROQ_API_KEY"
    )


    if not api_key:

        raise RuntimeError(
            "GROQ_API_KEY environment variable "
            "is not set."
        )


    client = Groq(
        api_key=api_key.strip()
    )


    grounded_data = (
        _prepare_grounded_data(
            result
        )
    )


    # =====================================================
    # GROUNDED REPORT PROMPT
    # =====================================================

    prompt = f"""
You are generating a professional AI-assisted
brain MRI screening report.

Your task is NOT to diagnose the patient.

Your task is to explain the verified outputs
of a multi-stage AI pipeline in a clear,
coherent and useful way.

The report should provide CONTEXT and EXPLANATION,
not merely repeat the numerical values.

==================================================
STRICT GROUNDING RULES
==================================================

1. Use ONLY the information supplied in the
   VERIFIED AI PIPELINE OUTPUT section.

2. Never invent findings, symptoms, patient history,
   anatomical observations or clinical information.

3. Never infer or claim:
   - malignancy
   - tumor stage or grade
   - edema
   - necrosis
   - mass effect
   - invasion
   - metastasis
   - prognosis
   - treatment
   - treatment response

4. Never present an AI prediction as a confirmed
   medical diagnosis.

5. Preserve every supplied numerical value accurately.

6. Do not modify probabilities or confidence values.

7. Do not introduce medical facts that are not
   supported by the supplied data.

8. Explain what each AI pipeline stage means in
   the context of this screening workflow, but do
   not claim that the model proves a clinical condition.

9. Clearly distinguish:
   - model prediction
   - model confidence
   - segmentation output
   - XAI visualization
   from
   - definitive clinical diagnosis.

10. Do not provide treatment recommendations.

11. Use professional medical-report language while
    remaining understandable to a non-specialist.

==================================================
HOW TO INTERPRET THE PIPELINE
==================================================

Explain the relationship between the stages.

For example:

MRI validation establishes that the uploaded image
passed the brain-MRI screening stage.

Tumor screening determines whether the image proceeds
with a tumor-positive or tumor-negative result.

Tumor classification provides the model's predicted
tumor category and associated confidence.

Segmentation estimates the spatial region identified
by the segmentation model and provides its pixel area
and bounding coordinates.

Grad-CAM provides an explainability visualization showing
regions that contributed to the classification model's
decision. It must NOT be described as a definitive
anatomical tumor boundary.

These explanations should be connected naturally to the
actual supplied results.

==================================================
VERIFIED AI PIPELINE OUTPUT
==================================================

{json.dumps(
    grounded_data,
    indent=2
)}

==================================================
REPORT STRUCTURE
==================================================

Generate the following sections.

### 1. MRI Validation

Explain whether the image was classified as a brain MRI
and describe what this means for the next stage of the
AI pipeline.

Mention the model confidence in percentage form.

If probabilities are supplied, explain the dominant
classification without unnecessarily listing every
very small probability.

---

### 2. Tumor Screening

Explain whether the screening model detected a tumor.

Explain that this is the output of the AI screening
stage and that a positive screening result leads to
further classification and localization in this pipeline.

Mention the screening confidence.

Do not describe screening output as a confirmed diagnosis.

---

### 3. Tumor Classification

Explain the predicted tumor category and the model's
confidence.

If class probabilities are available, describe the
relative model preference between the evaluated
categories where useful.

Do not introduce characteristics of the tumor type
that are not present in the supplied data.

---

### 4. Segmentation and Localization

Explain what the segmentation result represents.

Describe:

- estimated tumor area in pixels
- estimated area percentage
- bounding-box coordinates

Explain that these measurements represent the output
of the segmentation/localization model.

Do not interpret the measurements as clinical tumor
volume, tumor stage, severity or prognosis.

---

### 5. Explainability (XAI)

Explain the availability of Grad-CAM and the Grad-CAM
heatmap.

Describe Grad-CAM as an interpretability mechanism that
highlights image regions contributing to the model's
classification decision.

Do NOT claim that the highlighted region proves the
exact anatomical tumor boundary.

---

### 6. Overall AI Interpretation

Write a coherent synthesis of the complete AI pipeline.

Connect the findings in this order:

MRI validation
→ tumor screening
→ tumor classification
→ segmentation/localization
→ XAI

Explain what the combined AI outputs indicate.

This section should provide useful context rather than
simply repeating previous sentences.

Do not call the result a confirmed diagnosis.

---

### 7. Important Medical Notice

State clearly that:

- this is an AI-assisted screening result
- model predictions are not definitive diagnoses
- confidence values represent model confidence
- the original MRI and AI outputs should be reviewed
  by a qualified medical professional
- clinical diagnosis requires appropriate professional
  evaluation

==================================================
STYLE REQUIREMENTS
==================================================

- Professional
- Clear
- Contextual
- Concise but informative
- Avoid unnecessary repetition
- Avoid excessive technical jargon
- Do not use a conversational tone
- Do not use emojis
- Do not give treatment advice
- Do not fabricate information

The final report should read like a professional
AI-assisted screening report rather than a chatbot response.

==================================================
END OF INSTRUCTIONS
==================================================
"""


    response = client.chat.completions.create(

        model=MODEL_NAME,

        messages=[

            {
                "role": "system",

                "content": (
                    "You are a medical AI report-writing "
                    "assistant. You explain verified AI "
                    "screening outputs in professional "
                    "language. You must remain strictly "
                    "grounded in the supplied data and "
                    "must never invent clinical findings "
                    "or present AI predictions as "
                    "definitive diagnoses."
                )
            },

            {
                "role": "user",

                "content": prompt
            }
        ],

        temperature=0.1
    )


    return (
        response
        .choices[0]
        .message
        .content
        .strip()
    )