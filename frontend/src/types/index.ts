/**
 * Brain Tumor MRI System - Type Definitions
 * Based on BRISC 2025 Dataset
 */

// ============================================
// USER & PROFILE
// ============================================

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: "clinician" | "radiologist" | "researcher";
  avatar?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserSettings {
  userId: string;
  theme: "light" | "dark" | "system";
  notificationsEnabled: boolean;
  analysisNotification: boolean;
  reportGeneratedNotification: boolean;
  confidenceThreshold: number; // 0-100
  showExplainability: boolean;
  autoGenerateReports: boolean;
  dataRetentionDays: number;
}

// ============================================
// MRI CLASSIFICATION - BRISC 2025 CLASSES
// ============================================

export type TumorType = "Glioma" | "Meningioma" | "Pituitary" | "NoTumor";

export type MRIPlane = "Axial" | "Coronal" | "Sagittal";

export interface ClassProbabilities {
  Glioma: number;
  Meningioma: number;
  Pituitary: number;
  NoTumor: number;
}

// ============================================
// PREDICTION & REPORT
// ============================================

export interface MRIPrediction {
  id: string;
  userId: string;
  imageId: string;
  imageName: string;
  imagePath: string;
  imageData?: string; // Base64 for preview
  prediction: TumorType;
  confidence: number; // 0-100
  classProbabilities: ClassProbabilities;
  mriPlane?: MRIPlane;
  modelVersion: string;
  modelName: string;
  processingStatus: "processing" | "completed" | "failed";
  processingError?: string;
  segmentationPath?: string; // Path to segmentation mask if available
  explainabilityVisualization?: string; // Base64 heatmap
  createdAt: Date;
  updatedAt: Date;
  processingTimeMs?: number;
}

export interface MRIReport {
  id: string;
  predictionId: string;
  userId: string;
  reportNumber: string; // e.g., "BR-2026-00124"
  prediction: TumorType;
  confidence: number;
  classProbabilities: ClassProbabilities;
  mriImage: string; // Base64 or path
  patientRef?: string; // Optional reference
  mriPlane?: MRIPlane;
  generationStatus: "pending" | "generated" | "failed";
  pdfPath?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface UploadedImage {
  id: string;
  userId: string;
  fileName: string;
  filePath: string;
  fileSize: number;
  mimeType: string;
  imageData: string; // Base64
  uploadedAt: Date;
  predictionId?: string; // Link to prediction if analyzed
  status: "uploaded" | "processing" | "analyzed" | "failed";
}

// ============================================
// DASHBOARD STATISTICS
// ============================================

export interface DashboardStatistics {
  totalScans: number;
  tumorDetected: number;
  noTumor: number;
  averageConfidence: number;
  predictionDistribution: {
    Glioma: number;
    Meningioma: number;
    Pituitary: number;
    NoTumor: number;
  };
  recentAnalyses: MRIPrediction[];
}

// ============================================
// APPLICATION STATE
// ============================================

export interface AppState {
  user?: UserProfile;
  settings: UserSettings;
  predictions: MRIPrediction[];
  reports: MRIReport[];
  uploadedImages: UploadedImage[];
  isAuthenticated: boolean;
}

// ============================================
// MODEL INFORMATION
// ============================================

export interface ModelInfo {
  name: string;
  version: string;
  inputFormat: "T1-weighted MRI";
  classes: number;
  dataset: string;
  datasetVersion: string;
  accuracy?: number;
  precision?: number;
  recall?: number;
  f1Score?: number;
  trainingDate?: Date;
}

// ============================================
// API RESPONSE TYPES
// ============================================

export interface PredictionResponse {
  success: boolean;
  prediction: MRIPrediction;
  error?: string;
}

export interface ReportGenerationResponse {
  success: boolean;
  report: MRIReport;
  error?: string;
}

export interface UploadResponse {
  success: boolean;
  image: UploadedImage;
  error?: string;
}
