export interface SceneTemplate {
  index: number;
  title: string;
  goal: string;
  location: string;
  action: string;
  shot: string;
  imagePromptTemplate: string;
  i2vPromptTemplate: string;
  negativePrompt: string;
  needsPackaging: boolean;
  needsProductWear: boolean;
  poseHint?: string;
}

export interface ScenarioTemplate {
  id: string;
  name: string;
  shortIntro: string;
  icon: string; // Lucide icon name
  numScenes: number;
  globalStyle: string;
  globalConstraints: string;
  scenes: SceneTemplate[];
}

export interface ApiSettings {
  apiKeys: string[];
  model: string;
}

export interface CampaignState {
  modelImages: File[];
  productImage: File | null;
  packagingType: 'package' | 'box';
  backgroundType: 'ai' | 'upload';
  backgroundImage: File | null;
  selectedScenarioId: string;
  status: 'idle' | 'generating' | 'completed';
  progress: number; // 0-100
  generatedScenes: GeneratedScene[];
  apiSettings: ApiSettings;
}

export interface GeneratedScene {
  templateId: number;
  imageUrl: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  prompt: string;
  i2vPrompt: string;
  settings: {
    angle: string;
    resolution: '1K' | '2K' | '4K';
  };
}
