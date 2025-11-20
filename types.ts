export interface AnalysisResult {
  compositionScore: number;
  critique: string;
  cropRecommendation: string;
  editingRecommendation: string;
  technicalTags: string[];
}

export enum AppState {
  IDLE = 'IDLE',
  ANALYZING = 'ANALYZING',
  REVIEW = 'REVIEW',
  EDITING = 'EDITING',
  COMPLETE = 'COMPLETE'
}

export interface ImageAsset {
  id: string;
  data: string; // base64
  mimeType: string;
}