from pathlib import Path
from datetime import datetime

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import (
    getSampleStyleSheet,
    ParagraphStyle
)
from reportlab.lib.units import mm

from reportlab.platypus import (
    SimpleDocTemplate,
    Paragraph,
    Spacer,
    Table,
    TableStyle,
    Image,
    PageBreak
)


# =========================================================
# HELPERS
# =========================================================

def _pct(value):

    if value is None:
        return "Not available"

    return f"{float(value) * 100:.2f}%"


def _image_path(images, key):

    item = images.get(key)

    if not isinstance(item, dict):
        return None

    path = item.get("path")

    if not path:
        return None

    path = Path(path)

    if path.exists():
        return path

    return None


def _header_footer(canvas, doc):

    canvas.saveState()

    width, _ = A4

    canvas.setStrokeColor(
        colors.HexColor("#D9E2EC")
    )

    canvas.line(
        18 * mm,
        15 * mm,
        width - 18 * mm,
        15 * mm
    )

    canvas.setFont(
        "Helvetica",
        8
    )

    canvas.setFillColor(
        colors.HexColor("#667085")
    )

    canvas.drawString(
        18 * mm,
        9 * mm,
        "CTS Brain Tumor Detection - AI-Assisted Screening"
    )

    canvas.drawRightString(
        width - 18 * mm,
        9 * mm,
        f"Page {doc.page}"
    )

    canvas.restoreState()


def _section(text):

    return Paragraph(

        text,

        ParagraphStyle(
            "SectionStyle",

            fontName="Helvetica-Bold",

            fontSize=12,

            leading=15,

            textColor=colors.HexColor(
                "#17324D"
            ),

            spaceBefore=5,

            spaceAfter=6
        )
    )


def _table(data, widths):

    table = Table(
        data,
        colWidths=widths,
        repeatRows=1
    )

    table.setStyle(

        TableStyle([

            (
                "BACKGROUND",
                (0, 0),
                (-1, 0),
                colors.HexColor("#EAF2F8")
            ),

            (
                "TEXTCOLOR",
                (0, 0),
                (-1, 0),
                colors.HexColor("#17324D")
            ),

            (
                "FONTNAME",
                (0, 0),
                (-1, 0),
                "Helvetica-Bold"
            ),

            (
                "FONTNAME",
                (0, 1),
                (-1, -1),
                "Helvetica"
            ),

            (
                "FONTSIZE",
                (0, 0),
                (-1, -1),
                9
            ),

            (
                "GRID",
                (0, 0),
                (-1, -1),
                0.5,
                colors.HexColor("#D9E2EC")
            ),

            (
                "VALIGN",
                (0, 0),
                (-1, -1),
                "TOP"
            ),

            (
                "LEFTPADDING",
                (0, 0),
                (-1, -1),
                7
            ),

            (
                "RIGHTPADDING",
                (0, 0),
                (-1, -1),
                7
            ),

            (
                "TOPPADDING",
                (0, 0),
                (-1, -1),
                6
            ),

            (
                "BOTTOMPADDING",
                (0, 0),
                (-1, -1),
                6
            )
        ])
    )

    return table


def _make_image(
    path,
    title,
    max_w=78 * mm,
    max_h=62 * mm
):

    if path is None:
        return None

    img = Image(
        str(path)
    )

    scale = min(
        max_w / img.imageWidth,
        max_h / img.imageHeight,
        1.0
    )

    img.drawWidth = (
        img.imageWidth * scale
    )

    img.drawHeight = (
        img.imageHeight * scale
    )

    title_style = ParagraphStyle(

        "ImageTitle",

        fontName="Helvetica-Bold",

        fontSize=9,

        alignment=TA_CENTER,

        textColor=colors.HexColor(
            "#344054"
        ),

        spaceAfter=4
    )

    return [

        Paragraph(
            title,
            title_style
        ),

        img
    ]


# =========================================================
# LLM REPORT RENDERER
# =========================================================

def _add_llm_report(
    story,
    llm_report,
    body_style
):
    """
    Render the Groq-generated report into the PDF.
    """

    report_text = str(llm_report).strip()
    
    clean_text = ""
    for char in report_text:
        if ord(char) > 127:
            if char in '“”"':
                clean_text += '"'
            elif char in "‘’'":
                clean_text += "'"
            else:
                clean_text += "-"
        else:
            clean_text += char
            
    report_text = clean_text

    heading_style = ParagraphStyle(

        "LLMHeading",

        parent=body_style,

        fontName="Helvetica-Bold",

        fontSize=11,

        leading=15,

        textColor=colors.HexColor(
            "#17324D"
        ),

        spaceBefore=7,

        spaceAfter=5
    )

    for line in report_text.splitlines():

        line = line.strip()

        if not line:

            story.append(
                Spacer(
                    1,
                    2 * mm
                )
            )

            continue


        # Markdown headings

        if line.startswith("### "):

            story.append(

                Paragraph(
                    line[4:].strip(),
                    heading_style
                )
            )

            continue


        if line.startswith("## "):

            story.append(

                Paragraph(
                    line[3:].strip(),
                    heading_style
                )
            )

            continue


        if line.startswith("# "):

            story.append(

                Paragraph(
                    line[2:].strip(),
                    heading_style
                )
            )

            continue


        # Markdown bold

        parts = line.split("**")

        formatted = ""

        for i, part in enumerate(parts):

            if i % 2 == 1:

                formatted += (
                    "<b>"
                    + part
                    + "</b>"
                )

            else:

                formatted += part


        story.append(

            Paragraph(
                formatted,
                body_style
            )
        )


# =========================================================
# MAIN PDF FUNCTION
# =========================================================

def generate_pdf_report(
    result,
    llm_report=None,
    output_path=None
):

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
            "Cannot generate PDF from "
            "unsuccessful inference."
        )


    # -----------------------------------------------------
    # RESULT DATA
    # -----------------------------------------------------

    filename = result.get(
        "filename",
        "Unknown"
    )

    validation = result.get(
        "brain_mri_validation",
        {}
    )

    screening = result.get(
        "tumor_screening",
        {}
    )

    images = result.get(
        "images",
        {}
    )

    tumor_detected = bool(
        result.get(
            "tumor_detected",
            False
        )
    )

    tumor_type = result.get(
        "tumor_type"
    )

    confidence = result.get(
        "confidence"
    )

    area_pixels = result.get(
        "tumor_area_pixels"
    )

    area_percentage = result.get(
        "tumor_area_percentage"
    )

    bbox = result.get(
        "bbox"
    )


    # -----------------------------------------------------
    # LLM STATUS
    # -----------------------------------------------------

    print(
        "========================================"
    )

    print(
        "PDF REPORT GENERATOR"
    )

    print(
        "========================================"
    )

    if llm_report:

        print(
            "LLM report received: TRUE"
        )

        print(
            "LLM report length:",
            len(str(llm_report))
        )

    else:

        print(
            "LLM report received: FALSE"
        )

        print(
            "Fallback report will be used."
        )


    # -----------------------------------------------------
    # OUTPUT
    # -----------------------------------------------------

    if output_path is None:

        output_dir = Path(
            "/content/dl_outputs"
        )

        output_dir.mkdir(
            parents=True,
            exist_ok=True
        )

        output_path = (

            output_dir /

            f"{Path(filename).stem}"
            "_grounded_report.pdf"
        )

    else:

        output_path = Path(
            output_path
        )

        output_path.parent.mkdir(
            parents=True,
            exist_ok=True
        )


    # -----------------------------------------------------
    # STYLES
    # -----------------------------------------------------

    styles = getSampleStyleSheet()


    title_style = ParagraphStyle(

        "TitleCustom",

        parent=styles["Title"],

        fontName="Helvetica-Bold",

        fontSize=20,

        leading=24,

        alignment=TA_CENTER,

        textColor=colors.HexColor(
            "#17324D"
        ),

        spaceAfter=5
    )


    subtitle_style = ParagraphStyle(

        "SubtitleCustom",

        parent=styles["Normal"],

        fontSize=10,

        leading=14,

        alignment=TA_CENTER,

        textColor=colors.HexColor(
            "#667085"
        ),

        spaceAfter=15
    )


    body_style = ParagraphStyle(

        "BodyCustom",

        parent=styles["BodyText"],

        fontSize=9.5,

        leading=14,

        textColor=colors.HexColor(
            "#344054"
        ),

        spaceAfter=6
    )


    # -----------------------------------------------------
    # DOCUMENT
    # -----------------------------------------------------

    doc = SimpleDocTemplate(

        str(output_path),

        pagesize=A4,

        rightMargin=18 * mm,

        leftMargin=18 * mm,

        topMargin=18 * mm,

        bottomMargin=20 * mm,

        title=(
            "Brain MRI AI-Assisted "
            "Screening Report"
        ),

        author=(
            "CTS Brain Tumor Detection"
        )
    )


    story = []


    # =====================================================
    # PAGE 1
    # =====================================================

    story.append(
        Spacer(
            1,
            8 * mm
        )
    )


    story.append(

        Paragraph(

            "BRAIN MRI AI-ASSISTED<br/>"
            "SCREENING REPORT",

            title_style
        )
    )


    story.append(

        Paragraph(

            "Grounded report generated from "
            "the CTS deep-learning pipeline",

            subtitle_style
        )
    )


    story.append(

        _table(

            [
                [
                    "Report Information",
                    "Value"
                ],

                [
                    "Input filename",
                    str(filename)
                ],

                [
                    "Generated",
                    datetime.now().strftime(
                        "%Y-%m-%d %H:%M:%S"
                    )
                ],

                [
                    "MRI validation",

                    (
                        "Brain MRI detected"

                        if validation.get(
                            "is_brain_mri"
                        ) is True

                        else
                        "Not classified as brain MRI"
                    )
                ],

                [
                    "Tumor screening",

                    (
                        "Tumor detected"

                        if tumor_detected

                        else
                        "No tumor detected"
                    )
                ]
            ],

            [
                55 * mm,
                115 * mm
            ]
        )
    )


    story.append(
        Spacer(
            1,
            7 * mm
        )
    )


    # =====================================================
    # 1 MRI VALIDATION
    # =====================================================

    story.append(
        _section(
            "1. MRI Validation"
        )
    )


    story.append(

        _table(

            [
                [
                    "Finding",
                    "Result"
                ],

                [
                    "MRI classification",

                    (
                        "Brain MRI"

                        if validation.get(
                            "is_brain_mri"
                        ) is True

                        else
                        "Not brain MRI"
                    )
                ],

                [
                    "Confidence",

                    _pct(
                        validation.get(
                            "confidence"
                        )
                    )
                ]
            ],

            [
                55 * mm,
                115 * mm
            ]
        )
    )


    # =====================================================
    # 2 TUMOR SCREENING
    # =====================================================

    story.append(
        _section(
            "2. Tumor Screening"
        )
    )


    story.append(

        _table(

            [
                [
                    "Finding",
                    "Result"
                ],

                [
                    "Screening result",

                    (
                        "Tumor detected"

                        if tumor_detected

                        else
                        "No tumor detected"
                    )
                ],

                [
                    "Confidence",

                    _pct(
                        screening.get(
                            "confidence"
                        )
                    )
                ]
            ],

            [
                55 * mm,
                115 * mm
            ]
        )
    )


    # =====================================================
    # 3 TUMOR CLASSIFICATION
    # =====================================================

    story.append(
        _section(
            "3. Tumor Classification"
        )
    )


    story.append(

        _table(

            [
                [
                    "Finding",
                    "Result"
                ],

                [
                    "Predicted tumor type",

                    (
                        tumor_type.capitalize()

                        if tumor_type

                        else
                        "Not available"
                    )
                ],

                [
                    "Classification confidence",

                    _pct(
                        confidence
                    )
                ]
            ],

            [
                55 * mm,
                115 * mm
            ]
        )
    )


    # =====================================================
    # 4 SEGMENTATION
    # =====================================================

    bbox_text = (
        "Not available"
    )


    if isinstance(
        bbox,
        dict
    ):

        bbox_text = (

            f"x_min={bbox.get('x_min')}, "
            f"y_min={bbox.get('y_min')}, "
            f"x_max={bbox.get('x_max')}, "
            f"y_max={bbox.get('y_max')}"
        )


    story.append(
        _section(
            "4. Segmentation & Localization"
        )
    )


    story.append(

        _table(

            [
                [
                    "Measurement",
                    "Result"
                ],

                [
                    "Estimated tumor area",

                    (
                        f"{area_pixels} pixels"

                        if area_pixels is not None

                        else
                        "Not available"
                    )
                ],

                [
                    "Estimated area percentage",

                    (
                        f"{float(area_percentage):.2f}%"

                        if area_percentage is not None

                        else
                        "Not available"
                    )
                ],

                [
                    "Bounding region",

                    bbox_text
                ]
            ],

            [
                55 * mm,
                115 * mm
            ]
        )
    )


    # =====================================================
    # PAGE 2 — VISUALS
    # =====================================================

    story.append(
        PageBreak()
    )


    story.append(
        _section(
            "5. Visual Analysis Outputs"
        )
    )


    image_specs = [

        (
            "original",
            "Original MRI"
        ),

        (
            "mask",
            "U-Net Segmentation Mask"
        ),

        (
            "crop",
            "Tumor ROI / Crop"
        ),

        (
            "gradcam",
            "Masked Grad-CAM Overlay"
        ),

        (
            "gradcam_heatmap",
            "Grad-CAM Heatmap"
        )
    ]


    cards = []


    for key, title in image_specs:

        card = _make_image(

            _image_path(
                images,
                key
            ),

            title
        )


        if card:

            cards.append(
                card
            )


    for i in range(
        0,
        len(cards),
        2
    ):

        row = []


        for card in cards[
            i:i + 2
        ]:

            cell = Table(

                [
                    [item]
                    for item in card
                ],

                colWidths=[
                    82 * mm
                ]
            )


            cell.setStyle(

                TableStyle([

                    (
                        "ALIGN",
                        (0, 0),
                        (-1, -1),
                        "CENTER"
                    ),

                    (
                        "VALIGN",
                        (0, 0),
                        (-1, -1),
                        "MIDDLE"
                    )
                ])
            )


            row.append(
                cell
            )


        while len(row) < 2:

            row.append("")


        gallery = Table(

            [row],

            colWidths=[
                86 * mm,
                86 * mm
            ]
        )


        gallery.setStyle(

            TableStyle([

                (
                    "VALIGN",
                    (0, 0),
                    (-1, -1),
                    "TOP"
                ),

                (
                    "ALIGN",
                    (0, 0),
                    (-1, -1),
                    "CENTER"
                )
            ])
        )


        story.append(
            gallery
        )


        story.append(
            Spacer(
                1,
                3 * mm
            )
        )


    story.append(

        Paragraph(

            "<b>XAI note:</b> Grad-CAM visualizations "
            "indicate image regions contributing to "
            "the model classification. They should not "
            "be interpreted as definitive anatomical "
            "boundaries or standalone clinical findings.",

            body_style
        )
    )


    # =====================================================
    # PAGE 3 — ACTUAL GROQ REPORT
    # =====================================================

    story.append(
        PageBreak()
    )


    story.append(
        _section(
            "6. AI-Generated Findings"
        )
    )


    if llm_report:

        print(
            "Using GROQ report in PDF."
        )


        _add_llm_report(

            story,

            llm_report,

            body_style
        )


    else:

        print(
            "Using fallback summary."
        )


        if (
            tumor_detected
            and tumor_type
        ):

            summary = (

                f"The AI pipeline detected a tumor "
                f"and classified the detected tumor "
                f"as <b>{tumor_type.capitalize()}</b> "
                f"with a model confidence of "
                f"<b>{_pct(confidence)}</b>."
            )

        elif tumor_detected:

            summary = (
                "The AI pipeline detected a tumor, "
                "but tumor-type classification was "
                "unavailable."
            )

        else:

            summary = (
                "The AI pipeline did not detect a "
                "tumor in the processed image."
            )


        story.append(

            Paragraph(
                summary,
                body_style
            )
        )


    # =====================================================
    # MEDICAL NOTICE
    # =====================================================

    story.append(
        Spacer(
            1,
            8 * mm
        )
    )


    disclaimer = Table(

        [[

            Paragraph(

                "<b>IMPORTANT MEDICAL NOTICE</b>"
                "<br/><br/>"

                "This document is an AI-assisted "
                "screening report generated from "
                "model outputs. It is not a definitive "
                "medical diagnosis. Model confidence "
                "values represent model outputs and "
                "should not be interpreted as clinical "
                "certainty. Findings and visualizations "
                "should be reviewed by a qualified "
                "medical professional.",

                body_style
            )

        ]],

        colWidths=[
            170 * mm
        ]
    )


    disclaimer.setStyle(

        TableStyle([

            (
                "BACKGROUND",
                (0, 0),
                (-1, -1),
                colors.HexColor("#FFF7E6")
            ),

            (
                "BOX",
                (0, 0),
                (-1, -1),
                1,
                colors.HexColor("#E5A000")
            ),

            (
                "LEFTPADDING",
                (0, 0),
                (-1, -1),
                10
            ),

            (
                "RIGHTPADDING",
                (0, 0),
                (-1, -1),
                10
            ),

            (
                "TOPPADDING",
                (0, 0),
                (-1, -1),
                10
            ),

            (
                "BOTTOMPADDING",
                (0, 0),
                (-1, -1),
                10
            )
        ])
    )


    story.append(
        disclaimer
    )


    # =====================================================
    # BUILD PDF
    # =====================================================

    doc.build(

        story,

        onFirstPage=_header_footer,

        onLaterPages=_header_footer
    )


    print(
        "PDF generated:",
        output_path
    )


    return str(
        output_path
    )
