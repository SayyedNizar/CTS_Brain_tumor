/**
 * Storage/Persistence Service
 * Handles localStorage for demo; can be swapped with backend API
 */

import type {
  MRIPrediction,
  MRIReport,
  UploadedImage,
  UserProfile,
  UserSettings,
} from "../types";

const STORAGE_KEYS = {
  USER: "brain_mri_user",
  SETTINGS: "brain_mri_settings",
  PREDICTIONS: "brain_mri_predictions",
  REPORTS: "brain_mri_reports",
  IMAGES: "brain_mri_images",
};

// ============================================
// USER PROFILE
// ============================================

export const userProfileService = {
  getProfile(): UserProfile | null {
    const data = localStorage.getItem(STORAGE_KEYS.USER);
    return data ? JSON.parse(data) : null;
  },

  setProfile(profile: UserProfile): void {
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(profile));
  },

  createDefaultProfile(): UserProfile {
    const profile: UserProfile = {
      id: "user-001",
      name: "Dr. Sharma",
      email: "dr.sharma@hospital.com",
      role: "clinician",
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.setProfile(profile);
    return profile;
  },

  updateProfile(updates: Partial<UserProfile>): UserProfile {
    const current = this.getProfile() || this.createDefaultProfile();
    const updated = {
      ...current,
      ...updates,
      updatedAt: new Date(),
    };
    this.setProfile(updated);
    return updated;
  },
};

// ============================================
// USER SETTINGS
// ============================================

export const userSettingsService = {
  getSettings(): UserSettings {
    const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (data) {
      return JSON.parse(data);
    }
    return this.createDefaultSettings();
  },

  setSettings(settings: UserSettings): void {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  },

  createDefaultSettings(): UserSettings {
    const profile = userProfileService.getProfile() || userProfileService.createDefaultProfile();
    const settings: UserSettings = {
      userId: profile.id,
      theme: "light",
      notificationsEnabled: true,
      analysisNotification: true,
      reportGeneratedNotification: true,
      confidenceThreshold: 70,
      showExplainability: true,
      autoGenerateReports: true,
      dataRetentionDays: 90,
    };
    this.setSettings(settings);
    return settings;
  },

  updateSettings(updates: Partial<UserSettings>): UserSettings {
    const current = this.getSettings();
    const updated = { ...current, ...updates };
    this.setSettings(updated);
    return updated;
  },
};

// ============================================
// PREDICTIONS
// ============================================

export const predictionsService = {
  getPredictions(): MRIPrediction[] {
    const data = localStorage.getItem(STORAGE_KEYS.PREDICTIONS);
    return data ? JSON.parse(data) : [];
  },

  setPredictions(predictions: MRIPrediction[]): void {
    localStorage.setItem(STORAGE_KEYS.PREDICTIONS, JSON.stringify(predictions));
  },

  savePrediction(prediction: MRIPrediction): MRIPrediction {
    const predictions = this.getPredictions();
    predictions.push(prediction);
    this.setPredictions(predictions);
    return prediction;
  },

  getPredictionById(id: string): MRIPrediction | null {
    const predictions = this.getPredictions();
    return predictions.find((p) => p.id === id) || null;
  },

  updatePrediction(id: string, updates: Partial<MRIPrediction>): MRIPrediction | null {
    const predictions = this.getPredictions();
    const index = predictions.findIndex((p) => p.id === id);
    if (index === -1) return null;

    const updated = { ...predictions[index], ...updates, updatedAt: new Date() };
    predictions[index] = updated;
    this.setPredictions(predictions);
    return updated;
  },

  deletePrediction(id: string): boolean {
    const predictions = this.getPredictions();
    const filtered = predictions.filter((p) => p.id !== id);
    if (filtered.length === predictions.length) return false;
    this.setPredictions(filtered);
    return true;
  },

  getRecentPredictions(limit: number = 10): MRIPrediction[] {
    const predictions = this.getPredictions();
    return predictions.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, limit);
  },
};

// ============================================
// REPORTS
// ============================================

export const reportsService = {
  getReports(): MRIReport[] {
    const data = localStorage.getItem(STORAGE_KEYS.REPORTS);
    return data ? JSON.parse(data) : [];
  },

  setReports(reports: MRIReport[]): void {
    localStorage.setItem(STORAGE_KEYS.REPORTS, JSON.stringify(reports));
  },

  saveReport(report: MRIReport): MRIReport {
    const reports = this.getReports();
    reports.push(report);
    this.setReports(reports);
    return report;
  },

  getReportById(id: string): MRIReport | null {
    const reports = this.getReports();
    return reports.find((r) => r.id === id) || null;
  },

  getReportByPredictionId(predictionId: string): MRIReport | null {
    const reports = this.getReports();
    return reports.find((r) => r.predictionId === predictionId) || null;
  },

  updateReport(id: string, updates: Partial<MRIReport>): MRIReport | null {
    const reports = this.getReports();
    const index = reports.findIndex((r) => r.id === id);
    if (index === -1) return null;

    const updated = { ...reports[index], ...updates, updatedAt: new Date() };
    reports[index] = updated;
    this.setReports(reports);
    return updated;
  },

  deleteReport(id: string): boolean {
    const reports = this.getReports();
    const filtered = reports.filter((r) => r.id !== id);
    if (filtered.length === reports.length) return false;
    this.setReports(filtered);
    return true;
  },

  getRecentReports(limit: number = 10): MRIReport[] {
    const reports = this.getReports();
    return reports.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, limit);
  },

  generateReportNumber(): string {
    const timestamp = new Date();
    const year = timestamp.getFullYear();
    const reports = this.getReports();
    const count = reports.filter((r) => r.reportNumber.startsWith(`BR-${year}`)).length + 1;
    return `BR-${year}-${String(count).padStart(5, "0")}`;
  },
};

// ============================================
// UPLOADED IMAGES
// ============================================

export const uploadedImagesService = {
  getImages(): UploadedImage[] {
    const data = localStorage.getItem(STORAGE_KEYS.IMAGES);
    return data ? JSON.parse(data) : [];
  },

  setImages(images: UploadedImage[]): void {
    localStorage.setItem(STORAGE_KEYS.IMAGES, JSON.stringify(images));
  },

  saveImage(image: UploadedImage): UploadedImage {
    const images = this.getImages();
    images.push(image);
    this.setImages(images);
    return image;
  },

  getImageById(id: string): UploadedImage | null {
    const images = this.getImages();
    return images.find((i) => i.id === id) || null;
  },

  updateImage(id: string, updates: Partial<UploadedImage>): UploadedImage | null {
    const images = this.getImages();
    const index = images.findIndex((i) => i.id === id);
    if (index === -1) return null;

    const updated = { ...images[index], ...updates };
    images[index] = updated;
    this.setImages(images);
    return updated;
  },

  deleteImage(id: string): boolean {
    const images = this.getImages();
    const filtered = images.filter((i) => i.id !== id);
    if (filtered.length === images.length) return false;
    this.setImages(filtered);
    return true;
  },

  getRecentImages(limit: number = 10): UploadedImage[] {
    const images = this.getImages();
    return images
      .sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime())
      .slice(0, limit);
  },
};

// ============================================
// CLEANUP & INITIALIZATION
// ============================================

export const storageService = {
  initializeStorage(): void {
    // Create default profile and settings if not exist
    if (!userProfileService.getProfile()) {
      userProfileService.createDefaultProfile();
      userSettingsService.createDefaultSettings();
    }
  },

  clearAllData(): void {
    Object.values(STORAGE_KEYS).forEach((key) => {
      localStorage.removeItem(key);
    });
  },

  exportData() {
    return {
      user: userProfileService.getProfile(),
      settings: userSettingsService.getSettings(),
      predictions: predictionsService.getPredictions(),
      reports: reportsService.getReports(),
      images: uploadedImagesService.getImages(),
    };
  },

  importData(data: any): void {
    if (data.user) userProfileService.setProfile(data.user);
    if (data.settings) userSettingsService.setSettings(data.settings);
    if (data.predictions) predictionsService.setPredictions(data.predictions);
    if (data.reports) reportsService.setReports(data.reports);
    if (data.images) uploadedImagesService.setImages(data.images);
  },
};
