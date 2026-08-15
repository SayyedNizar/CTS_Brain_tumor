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

import type {
  MRIPrediction,
  ClassProbabilities,
  TumorType,
  ModelInfo,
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
    const validExtensions = ["jpg", "jpeg"];

    const validMimeTypes = [
      "image/jpeg",
      "image/jpg",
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

    return extensionValid && mimeValid;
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
          "Invalid file format. Please upload a JPG or JPEG MRI image.",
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
// PREDICTION SERVICE
// ============================================

export const predictionService = {
  async predictMRI(
    imageData: string,
    imageName: string,
    userId: string = "user-001"
  ): Promise<MRIPrediction> {
    try {
      // Temporary frontend simulation.
      // This should later be replaced by the
      // real backend prediction call.

      await new Promise(
        (resolve) =>
          setTimeout(
            resolve,
            1000 +
              Math.random() *
                1000
          )
      );

      const prediction =
        generateMockPrediction();

      return {
        ...prediction,
        userId,
        imageName,
        imageData,
      };
    } catch (error) {
      throw new Error(
        `Prediction failed: ${
          error instanceof Error
            ? error.message
            : String(error)
        }`
      );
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
  },
};