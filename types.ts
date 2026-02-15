
export type ActiveTab = 'image-gen' | 'image-edit' | 'video-gen' | 'video-animate' | 'voice-gen';

export interface GenerationResult {
  type: 'image' | 'video' | 'audio';
  url: string;
  prompt: string;
  timestamp: number;
}

export enum ImageSize {
  K1 = '1K',
  K2 = '2K',
  K4 = '4K'
}

export enum AspectRatio {
  Landscape = '16:9',
  Portrait = '9:16',
  Square = '1:1'
}

export enum VoiceTone {
  Energetic = 'Energetic',
  Calm = 'Calm',
  Dramatic = 'Dramatic',
  Narrator = 'Narrator',
  YouTube = 'YouTube Style'
}

export interface AppState {
  isApiKeySelected: boolean;
  history: GenerationResult[];
  isLoading: boolean;
  error: string | null;
}
