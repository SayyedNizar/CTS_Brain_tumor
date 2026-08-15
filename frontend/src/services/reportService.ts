/**
 * Report Generation Service
 * Handles report creation and PDF generation
 */

import type {
  MRIReport,
  MRIPrediction,
} from "../types";

import { reportsService } from "./storageService";

export const reportGenerationService = {
  createReport(
    prediction: MRIPrediction
  ): MRIReport {
    const report: MRIReport = {
      id:
        `report-${Date.now()}-${Math.random()
          .toString(36)
          .slice(2, 11)}`,

      predictionId:
        prediction.id,

      userId:
        prediction.userId,

      reportNumber:
        reportsService.generateReportNumber(),

      prediction:
        prediction.prediction,

      confidence:
        prediction.confidence,

      classProbabilities:
        prediction.classProbabilities,

      mriImage:
        prediction.imageData || "",

      mriPlane:
        prediction.mriPlane,

      generationStatus:
        "generated",

      createdAt:
        new Date(),

      updatedAt:
        new Date(),
    };

    return reportsService.saveReport(
      report
    );
  },

  generateHTMLReport(
    report: MRIReport,
    modelName: string,
    modelVersion: string
  ): string {
    const confidenceColor =
      report.confidence >= 80
        ? "#27ae60"
        : report.confidence >= 60
        ? "#f39c12"
        : "#e74c3c";

    return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>
    Brain MRI Analysis Report - ${report.reportNumber}
  </title>

  <style>
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    body {
      font-family:
        -apple-system,
        BlinkMacSystemFont,
        "Segoe UI",
        Roboto,
        Arial,
        sans-serif;

      color: #333;
      background: #f5f5f5;
      line-height: 1.6;
      padding: 20px;
    }

    .report-container {
      max-width: 800px;
      margin: 0 auto;
      background: white;
      padding: 40px;
      border-radius: 8px;
    }

    .header {
      border-bottom: 2px solid #06265c;
      padding-bottom: 20px;
      margin-bottom: 30px;
    }

    .title {
      color: #06265c;
      font-size: 28px;
      font-weight: 700;
    }

    .meta {
      color: #7b8799;
      font-size: 13px;
      margin-top: 6px;
    }

    .section {
      margin-bottom: 30px;
    }

    .section-title {
      color: #06265c;
      font-size: 16px;
      font-weight: 600;
      border-bottom: 1px solid #dce3ed;
      padding-bottom: 8px;
      margin-bottom: 15px;
    }

    .mri-image {
      display: block;
      max-width: 100%;
      max-height: 420px;
      margin: 0 auto;
      border: 1px solid #dce3ed;
      border-radius: 8px;
    }

    .prediction-card {
      border: 2px solid ${confidenceColor};
      background: #f8fafb;
      border-radius: 8px;
      padding: 20px;
    }

    .prediction {
      color: #06265c;
      font-size: 30px;
      font-weight: 700;
      margin-bottom: 10px;
    }

    .confidence {
      display: inline-block;
      background: ${confidenceColor};
      color: white;
      padding: 7px 14px;
      border-radius: 20px;
      font-weight: 600;
    }

    .probability {
      margin-bottom: 14px;
    }

    .probability-row {
      display: flex;
      justify-content: space-between;
      font-size: 14px;
      margin-bottom: 6px;
    }

    .bar {
      height: 7px;
      background: #e5eaf1;
      border-radius: 4px;
      overflow: hidden;
    }

    .fill {
      height: 100%;
      background: #155dcc;
    }

    .info-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
    }

    .info {
      background: #f8fafb;
      border-radius: 6px;
      padding: 12px;
    }

    .label {
      color: #7b8799;
      font-size: 11px;
      text-transform: uppercase;
    }

    .value {
      color: #06265c;
      font-size: 14px;
      font-weight: 600;
    }

    .disclaimer {
      background: #fef5e7;
      border-left: 4px solid #f39c12;
      padding: 15px;
      font-size: 13px;
    }

    .footer {
      border-top: 1px solid #dce3ed;
      margin-top: 30px;
      padding-top: 15px;
      color: #7b8799;
      text-align: center;
      font-size: 12px;
    }

    @media print {
      body {
        background: white;
        padding: 0;
      }

      .report-container {
        border-radius: 0;
      }
    }
  </style>
</head>

<body>
  <div class="report-container">

    <div class="header">
      <div class="title">
        Brain MRI Analysis Report
      </div>

      <div class="meta">
        Report ID: ${report.reportNumber}
      </div>

      <div class="meta">
        Generated:
        ${new Date(
          report.createdAt
        ).toLocaleString()}
      </div>
    </div>

    ${
      report.mriImage
        ? `
      <div class="section">
        <div class="section-title">
          MRI Image
        </div>

        <img
          src="${report.mriImage}"
          alt="Brain MRI scan"
          class="mri-image"
        />

        ${
          report.mriPlane
            ? `
          <p
            style="
              text-align:center;
              color:#7b8799;
              font-size:13px;
              margin-top:8px;
            "
          >
            MRI Plane: ${report.mriPlane}
          </p>
        `
            : ""
        }
      </div>
    `
        : ""
    }

    <div class="section">
      <div class="section-title">
        AI-Assisted Prediction
      </div>

      <div class="prediction-card">
        <div class="prediction">
          ${report.prediction}
        </div>

        <span class="confidence">
          ${report.confidence}% confidence
        </span>
      </div>
    </div>

    <div class="section">
      <div class="section-title">
        Classification Probabilities
      </div>

      ${this_probability(
        "Glioma",
        report.classProbabilities.Glioma
      )}

      ${this_probability(
        "Meningioma",
        report.classProbabilities.Meningioma
      )}

      ${this_probability(
        "Pituitary",
        report.classProbabilities.Pituitary
      )}

      ${this_probability(
        "No Tumor",
        report.classProbabilities.NoTumor
      )}
    </div>

    <div class="section">
      <div class="section-title">
        Model Information
      </div>

      <div class="info-grid">
        <div class="info">
          <div class="label">
            Model Name
          </div>

          <div class="value">
            ${modelName}
          </div>
        </div>

        <div class="info">
          <div class="label">
            Model Version
          </div>

          <div class="value">
            ${modelVersion}
          </div>
        </div>

        <div class="info">
          <div class="label">
            Dataset
          </div>

          <div class="value">
            BRISC 2025
          </div>
        </div>

        <div class="info">
          <div class="label">
            Input
          </div>

          <div class="value">
            T1-weighted MRI
          </div>
        </div>
      </div>
    </div>

    <div class="disclaimer">
      <strong>
        Clinical Disclaimer
      </strong>

      <p style="margin-top:8px">
        This is an AI-assisted analysis for
        research and educational purposes only.
        This result is not a medical diagnosis.
        Clinical interpretation must be performed
        by a qualified healthcare professional.
      </p>
    </div>

    <div class="footer">
      Brain Tumor MRI Analysis System |
      BRISC 2025
    </div>

  </div>
</body>
</html>
`;
  },

  downloadReportAsPDF(
    report: MRIReport,
    modelName: string,
    modelVersion: string
  ): void {
    const html =
      this.generateHTMLReport(
        report,
        modelName,
        modelVersion
      );

    const printWindow =
      window.open(
        "",
        "_blank",
        "height=700,width=900"
      );

    if (!printWindow) {
      console.error(
        "Unable to open print window. Please allow pop-ups."
      );

      return;
    }

    printWindow.document.open();
    printWindow.document.write(html);
    printWindow.document.close();

    printWindow.onload = () => {
      printWindow.focus();
      printWindow.print();
    };
  },

  getReportHTML(
    report: MRIReport,
    modelName: string,
    modelVersion: string
  ): string {
    return this.generateHTMLReport(
      report,
      modelName,
      modelVersion
    );
  },
};

function this_probability(
  label: string,
  probability: number
): string {
  const percentage =
    Math.max(
      0,
      Math.min(
        100,
        probability * 100
      )
    );

  return `
    <div class="probability">
      <div class="probability-row">
        <span>${label}</span>
        <strong>
          ${percentage.toFixed(1)}%
        </strong>
      </div>

      <div class="bar">
        <div
          class="fill"
          style="width:${percentage}%"
        ></div>
      </div>
    </div>
  `;
}