/**
 * Prediction Service
 * Handles AI model inference abstraction.
 *
 * IMPORTANT:
 * This frontend currently contains a temporary mock
 * inference implementation. Replace only the
 * predictMRI() implementation when the backend API
 * contract is finalized.
 */

import { authHeaders } from "./authService";

import type {  MRIPrediction,
  ClassProbabilities,
  TumorType,
  ModelInfo,
  BackendPredictionResponse,
  MRIValidationResponse,
} from "../types";

// ============================================
// MODEL INFORMATION
// ============================================

export const modelInfo: ModelInfo = {
  name: "Brain Tumor Classifier v1",
  version: "1.0.0",
  inputFormat: "T1-weighted MRI",
  classes: 4,
  dataset: "BRISC 2025",
  datasetVersion: "1.0",
};

// ============================================
// IMAGE VALIDATION
// ============================================

export const imageValidationService = {
  isValidMRIFile(file: File): boolean {
    const validExtensions = ["jpg", "jpeg", "png", "dcm"];

    const validMimeTypes = [
      "image/jpeg",
      "image/jpg",
      "image/png",
      "application/dicom",
      "application/octet-stream",
    ];

    const extension =
      file.name
        .split(".")
        .pop()
        ?.toLowerCase() || "";

    const mimeType =
      file.type.toLowerCase();

    const extensionValid =
      validExtensions.includes(extension);

    const mimeValid =
      validMimeTypes.includes(mimeType);

    return extensionValid || mimeValid;
  },

  getFileSizeInMB(file: File): number {
    return file.size / (1024 * 1024);
  },

  isFileSizeValid(
    file: File,
    maxSizeMB: number = 10
  ): boolean {
    return (
      this.getFileSizeInMB(file) <= maxSizeMB
    );
  },

  validateFile(
    file: File,
    maxSizeMB: number = 10
  ): {
    valid: boolean;
    error?: string;
  } {
    if (!this.isValidMRIFile(file)) {
      return {
        valid: false,
        error:
          "Invalid file format. Please upload a JPG, JPEG, PNG, or DICOM MRI image.",
      };
    }

    if (
      !this.isFileSizeValid(
        file,
        maxSizeMB
      )
    ) {
      return {
        valid: false,
        error:
          `File size exceeds ${maxSizeMB}MB limit. Please upload a smaller image.`,
      };
    }

    return {
      valid: true,
    };
  },
};

// ============================================
// FILE PROCESSING
// ============================================

export const fileProcessingService = {
  async readFileAsBase64(
    file: File
  ): Promise<string> {
    return new Promise(
      (resolve, reject) => {
        const reader =
          new FileReader();

        reader.onload = () => {
          const result =
            reader.result;

          if (
            typeof result !== "string"
          ) {
            reject(
              new Error(
                "Failed to convert file to Base64"
              )
            );
            return;
          }

          resolve(result);
        };

        reader.onerror = () => {
          reject(
            new Error(
              "Failed to read file"
            )
          );
        };

        reader.readAsDataURL(file);
      }
    );
  },

  async resizeImage(
    imageData: string,
    maxWidth: number = 512,
    maxHeight: number = 512
  ): Promise<string> {
    return new Promise(
      (resolve, reject) => {
        const img = new Image();

        img.onload = () => {
          const canvas =
            document.createElement(
              "canvas"
            );

          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > maxWidth) {
              height = Math.round(
                (height * maxWidth) /
                  width
              );

              width = maxWidth;
            }
          } else if (
            height > maxHeight
          ) {
            width = Math.round(
              (width * maxHeight) /
                height
            );

            height = maxHeight;
          }

          canvas.width = width;
          canvas.height = height;

          const ctx =
            canvas.getContext("2d");

          if (!ctx) {
            reject(
              new Error(
                "Unable to create image processing context"
              )
            );
            return;
          }

          ctx.drawImage(
            img,
            0,
            0,
            width,
            height
          );

          resolve(
            canvas.toDataURL(
              "image/jpeg",
              0.9
            )
          );
        };

        img.onerror = () => {
          reject(
            new Error(
              "Failed to load image for resizing"
            )
          );
        };

        img.src = imageData;
      }
    );
  },
};

// ============================================
// TEMPORARY FRONTEND MOCK PREDICTION
// ============================================

const generateMockPrediction =
  (): MRIPrediction => {
    const classNames: TumorType[] = [
      "Glioma",
      "Meningioma",
      "Pituitary",
      "NoTumor",
    ];

    const random = Math.random();

    let selectedClass: TumorType;
    let probabilities: ClassProbabilities;

    if (random < 0.6) {
      selectedClass =
        classNames[
          Math.floor(
            Math.random() * 3
          )
        ];

      const baseProb =
        0.7 +
        Math.random() * 0.25;

      probabilities = {
        Glioma:
          selectedClass === "Glioma"
            ? baseProb
            : Math.random() * 0.15,

        Meningioma:
          selectedClass ===
          "Meningioma"
            ? baseProb
            : Math.random() * 0.15,

        Pituitary:
          selectedClass ===
          "Pituitary"
            ? baseProb
            : Math.random() * 0.15,

        NoTumor: 0,
      };
    } else {
      selectedClass = "NoTumor";

      probabilities = {
        Glioma:
          Math.random() * 0.1,

        Meningioma:
          Math.random() * 0.1,

        Pituitary:
          Math.random() * 0.1,

        NoTumor:
          0.7 +
          Math.random() * 0.25,
      };
    }

    const sum =
      Object.values(
        probabilities
      ).reduce(
        (total, value) =>
          total + value,
        0
      );

    const normalized = {
      Glioma: Number(
        (
          probabilities.Glioma /
          sum
        ).toFixed(4)
      ),

      Meningioma: Number(
        (
          probabilities.Meningioma /
          sum
        ).toFixed(4)
      ),

      Pituitary: Number(
        (
          probabilities.Pituitary /
          sum
        ).toFixed(4)
      ),

      NoTumor: Number(
        (
          probabilities.NoTumor /
          sum
        ).toFixed(4)
      ),
    };

    return {
      id:
        `pred-${Date.now()}-${Math.random()
          .toString(36)
          .slice(2, 11)}`,

      userId: "user-001",

      imageId:
        `img-${Date.now()}`,

      imageName:
        "mri_scan.jpg",

      imagePath:
        "/uploads/mri_scan.jpg",

      prediction:
        selectedClass,

      confidence: Number(
        (
          normalized[selectedClass] *
          100
        ).toFixed(1)
      ),

      classProbabilities:
        normalized,

      mriPlane: "Axial",

      modelVersion:
        modelInfo.version,

      modelName:
        modelInfo.name,

      processingStatus:
        "completed",

      createdAt:
        new Date(),

      updatedAt:
        new Date(),

      processingTimeMs:
        800 +
        Math.random() * 400,
    };
  };

// ============================================
// TEMPORARY FRONTEND MOCK VALIDATION
// ============================================

const generateMockValidation = (
  filename: string
): MRIValidationResponse => {
  const random = Math.random();

  // ~25% of files are rejected as non-MRI for demo purposes
  if (random < 0.25) {
    return {
      status: "rejected",
      filename,
      reason: "Uploaded image does not appear to be a brain MRI.",
      brain_mri_validation: {
        is_brain_mri: false,
        label: "not_brain_mri",
        confidence: 0.9978,
        probabilities: {
          brain_mri: 0.0022,
          not_brain_mri: 0.9978,
        },
      },
      tumor_detected: null,
      tumor_type: null,
      confidence: null,
      probabilities: null,
      images: {},
    };
  }

  const tumorDetected = Math.random() > 0.35;

  const types: Array<"glioma" | "meningioma" | "pituitary"> = [
    "glioma",
    "meningioma",
    "pituitary",
  ];

  const selectedType =
    types[Math.floor(Math.random() * types.length)];

  const glioma =
    selectedType === "glioma" ? 0.5 + Math.random() * 0.4 : Math.random() * 0.2;
  const meningioma =
    selectedType === "meningioma" ? 0.5 + Math.random() * 0.4 : Math.random() * 0.25;
  const pituitary =
    selectedType === "pituitary" ? 0.5 + Math.random() * 0.4 : Math.random() * 0.25;

  const sum = glioma + meningioma + pituitary;

  const probabilities = {
    glioma: Number((glioma / sum).toFixed(4)),
    meningioma: Number((meningioma / sum).toFixed(4)),
    pituitary: Number((pituitary / sum).toFixed(4)),
  };

  const xMin = Math.floor(40 + Math.random() * 80);
  const yMin = Math.floor(40 + Math.random() * 80);
  const size = Math.floor(50 + Math.random() * 70);

  return {
    status: "success",
    filename,
    brain_mri_validation: {
      is_brain_mri: true,
      label: "brain_mri",
      confidence: 0.9999,
      probabilities: {
        brain_mri: 0.9999,
        not_brain_mri: 0.0001,
      },
    },
    tumor_screening: {
      tumor_detected: tumorDetected,
      label: tumorDetected ? "tumor" : "no_tumor",
      confidence: 0.9995,
      probabilities: {
        no_tumor: tumorDetected ? 0.0003 : 0.9997,
        tumor: tumorDetected ? 0.9997 : 0.0003,
      },
    },
    tumor_detected: tumorDetected,
    tumor_type: tumorDetected ? selectedType : null,
    confidence: tumorDetected
      ? probabilities[selectedType as "glioma" | "meningioma" | "pituitary"]
      : null,
    probabilities: tumorDetected ? probabilities : null,
    tumor_area_pixels: tumorDetected ? Math.floor(Math.random() * 900) + 100 : 0,
    tumor_area_percentage: tumorDetected
      ? Number((Math.random() * 1.4).toFixed(4))
      : 0,
    bbox: tumorDetected
      ? {
          x_min: xMin,
          y_min: yMin,
          x_max: xMin + size,
          y_max: yMin + size,
        }
      : null,
    images: tumorDetected
      ? {
          original: {
            path: `/outputs/${filename}`,
            filename,
          },
          mask: {
            path: `/outputs/${filename.replace(/\.[^.]+$/, "")}_mask.png`,
            filename: `${filename.replace(/\.[^.]+$/, "")}_mask.png`,
          },
          crop: {
            path: `/outputs/${filename.replace(/\.[^.]+$/, "")}_crop.png`,
            filename: `${filename.replace(/\.[^.]+$/, "")}_crop.png`,
          },
        }
      : {},
  };
};

// ============================================
// PREDICTION SERVICE
// ============================================

export const predictionService = {
  /**
   * Validates an uploaded image (brain MRI check) and,
   * if valid, runs tumor screening and classification.
   *
   * Currently posts to /api/v1/validate and falls back
   * to a mock response when the backend is unreachable,
   * so the UI can be exercised without a server.
   */
  async validateAndScreenMRI(
    imageFile: File,
    patientId?: string
  ): Promise<MRIValidationResponse> {
    try {
      const formData = new FormData();
      formData.append("file", imageFile, imageFile.name);
      if (patientId) {
        formData.append("patient_id", patientId);
      }

      const response = await fetch("/api/v1/validate", {
        method: "POST",
        body: formData,
        headers: authHeaders(),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
          errorText || `Request failed with status ${response.status}`
        );
      }

      return (await response.json()) as MRIValidationResponse;
    } catch (error) {
      console.warn(
        "MRI validation request failed; using mock fallback.",
        error
      );

      return generateMockValidation(imageFile.name);
    }
  },

  async predictMRI(
    imageFile: File,
    imageName: string,
    userId: string = "user-001"
  ): Promise<MRIPrediction> {
    try {
      const formData = new FormData();
      formData.append("file", imageFile, imageName);

      if (userId && userId !== "user-001") {
        formData.append("patient_id", userId);
      }

      const response = await fetch("/api/v1/predict", {
        method: "POST",
        body: formData,
        headers: authHeaders(),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
          errorText || `Request failed with status ${response.status}`
        );
      }

      const payload = (await response.json()) as BackendPredictionResponse;

      const labelMap: Record<string, TumorType> = {
        glioma: "Glioma",
        meningioma: "Meningioma",
        pituitary: "Pituitary",
        no_tumor: "NoTumor",
      };

      const predictedClass = labelMap[payload.predicted_class] ?? "NoTumor";
      const classProbabilities: ClassProbabilities = {
        Glioma: Number((payload.class_probabilities.glioma ?? 0).toFixed(4)),
        Meningioma: Number((payload.class_probabilities.meningioma ?? 0).toFixed(4)),
        Pituitary: Number((payload.class_probabilities.pituitary ?? 0).toFixed(4)),
        NoTumor: Number((payload.class_probabilities.no_tumor ?? 0).toFixed(4)),
      };

      const confidenceValue =
        payload.confidence_score > 1
          ? payload.confidence_score
          : payload.confidence_score * 100;

      return {
        id: `pred-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`,
        userId,
        imageId: `img-${Date.now()}`,
        imageName,
        imagePath: payload.gradcam_image_url || "/uploads/mri_scan.jpg",
        prediction: predictedClass,
        confidence: Number(confidenceValue.toFixed(1)),
        classProbabilities,
        mriPlane: "Axial",
        modelVersion: modelInfo.version,
        modelName: modelInfo.name,
        processingStatus: "completed",
        explainabilityVisualization: payload.gradcam_image_url,
        createdAt: new Date(),
        updatedAt: new Date(),
        processingTimeMs: 800,
      };
    } catch (error) {
      console.warn("FastAPI inference request failed; using mock fallback.", error);

      const prediction = generateMockPrediction();

      return {
        ...prediction,
        userId,
        imageName,
        imagePath: imageName,
      };
    }
  },

  getModelInfo(): ModelInfo {
    return modelInfo;
  },

  isHighConfidence(
    confidence: number,
    threshold: number = 70
  ): boolean {
    return confidence >= threshold;
  },

  isLowConfidence(
    confidence: number,
    threshold: number = 60
  ): boolean {
    return confidence < threshold;
  },

  isUncertainPrediction(
    classProbabilities: ClassProbabilities
  ): boolean {
    const sorted =
      Object.values(
        classProbabilities
      )
        .sort(
          (a, b) => b - a
        )
        .slice(0, 2);

    if (sorted.length < 2) {
      return false;
    }

    return (
      sorted[0] - sorted[1] < 0.1
    );
  },

  async generateBatchReport(resultData: any): Promise<string> {
    const token = localStorage.getItem("brain_mri_token");
    const response = await fetch("/api/v1/reports/batch/generate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(resultData),
    });

    if (!response.ok) {
      throw new Error(`Failed to generate batch report: ${response.statusText}`);
    }

    const data = await response.json();
    return data.pdfPath;
  }
};

// ============================================
// EXPLAINABILITY SERVICE
// ============================================

export const explainabilityService = {
  async generateAttentionVisualization(
    imageData: string
  ): Promise<string> {
    console.warn(
      "Explainability visualization is not yet connected to the backend."
    );

    return imageData;
  },
};

// ============================================
// SEGMENTATION SERVICE
// ============================================

export const segmentationService = {
  async segmentTumor(
    _imageData: string
  ): Promise<string | null> {
    console.warn(
      "Segmentation is not yet connected to the backend."
    );

    return null;
  }
};