/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { CreateCampaignView } from './components/CreateCampaignView';
import { CampaignResultsView } from './components/CampaignResultsView';
import { ApiSettingsModal } from './components/ApiSettingsModal';
import { CampaignState, GeneratedScene, ApiSettings } from './types';
import { SCENARIOS } from './data/scenarios';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI } from "@google/genai";
import { Settings } from 'lucide-react';

const STORAGE_KEY = 'remix_api_settings';

const getInitialApiSettings = (): ApiSettings => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (e) {
      console.error("Failed to parse stored API settings", e);
    }
  }
  return {
    apiKeys: [],
    model: 'gemini-2.5-flash-image'
  };
};

const INITIAL_STATE: CampaignState = {
  modelImages: [],
  productImage: null,
  packagingType: 'package',
  backgroundType: 'ai',
  backgroundImage: null,
  selectedScenarioId: 'morning-routine',
  status: 'idle',
  progress: 0,
  generatedScenes: [],
  apiSettings: getInitialApiSettings()
};

// Helper to convert File to base64 for Gemini
async function fileToGenerativePart(file: File): Promise<{ inlineData: { data: string; mimeType: string } }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      // Remove data url prefix (e.g. "data:image/jpeg;base64,")
      const base64Data = base64String.split(',')[1];
      resolve({
        inlineData: {
          data: base64Data,
          mimeType: file.type
        }
      });
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function App() {
  const [state, setState] = useState<CampaignState>(INITIAL_STATE);
  const [isApiModalOpen, setIsApiModalOpen] = useState(false);
  const keyIndexRef = React.useRef(0);

  const updateState = (updates: Partial<CampaignState>) => {
    setState(prev => ({ ...prev, ...updates }));
  };

  const handleSaveApiSettings = (settings: ApiSettings) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    updateState({ apiSettings: settings });
    keyIndexRef.current = 0; // Reset index when settings change
  };

  const getNextApiKey = () => {
    const keys = state.apiSettings.apiKeys;
    if (keys.length === 0) return process.env.GEMINI_API_KEY || '';
    
    const key = keys[keyIndexRef.current % keys.length];
    keyIndexRef.current++;
    return key;
  };

  const generateSingleScene = async (index: number, customPrompt?: string) => {
    try {
      setState(prev => {
        const newScenes = [...prev.generatedScenes];
        newScenes[index] = { 
          ...newScenes[index], 
          status: 'processing',
          prompt: customPrompt || newScenes[index].prompt 
        };
        return { ...prev, generatedScenes: newScenes };
      });

      const ai = new GoogleGenAI({ apiKey: getNextApiKey() });
      
      const imageParts = [];
      if (state.modelImages.length > 0) {
        imageParts.push(await fileToGenerativePart(state.modelImages[0]));
      }
      if (state.productImage) {
        imageParts.push(await fileToGenerativePart(state.productImage));
      }

      const scene = state.generatedScenes[index];
      const promptToUse = customPrompt || scene.prompt;
      
      const parts = [...imageParts, { text: promptToUse }];

      const response = await ai.models.generateContent({
        model: state.apiSettings.model,
        contents: { parts },
        config: {
          imageConfig: {
            aspectRatio: '9:16',
          }
        }
      });

      let imageUrl = '';
      if (response.candidates?.[0]?.content?.parts) {
        for (const part of response.candidates[0].content.parts) {
          if (part.inlineData) {
            imageUrl = `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
            break;
          }
        }
      }

      if (!imageUrl) {
        throw new Error("No image generated in response");
      }

      setState(prev => {
        const newScenes = [...prev.generatedScenes];
        newScenes[index] = {
          ...newScenes[index],
          status: 'completed',
          imageUrl: imageUrl
        };
        return { ...prev, generatedScenes: newScenes };
      });

    } catch (error) {
      console.error(`Error regenerating scene ${index + 1}:`, error);
      setState(prev => {
        const newScenes = [...prev.generatedScenes];
        newScenes[index] = {
          ...newScenes[index],
          status: 'failed',
        };
        return { ...prev, generatedScenes: newScenes };
      });
    }
  };

  const handleRegenerateScene = (index: number) => {
    generateSingleScene(index);
  };

  const handleUpdatePrompt = (index: number, newPrompt: string) => {
    setState(prev => {
      const newScenes = [...prev.generatedScenes];
      newScenes[index] = { ...newScenes[index], prompt: newPrompt };
      return { ...prev, generatedScenes: newScenes };
    });
  };

  const handleAdjustScene = (index: number, newPrompt: string) => {
    generateSingleScene(index, newPrompt);
  };

  const handleRetryFailed = async () => {
    const failedIndices = state.generatedScenes
      .map((scene, index) => scene.status === 'failed' ? index : -1)
      .filter(index => index !== -1);
    
    // We can run these in parallel or sequence. Sequence is safer for rate limits.
    for (const index of failedIndices) {
      await generateSingleScene(index);
    }
  };

  const handleGenerateAll = async () => {
    const pendingIndices = state.generatedScenes
      .map((scene, index) => (scene.status === 'pending' || scene.status === 'failed') ? index : -1)
      .filter(index => index !== -1);
    
    for (const index of pendingIndices) {
      await generateSingleScene(index);
    }
  };

  const handleGenerate = async (mode: 'auto' | 'manual') => {
    // In a real app, we would validate inputs here
    if (state.modelImages.length === 0) {
      alert("Vui lòng tải lên ít nhất 1 ảnh người mẫu");
      return;
    }
    if (!state.productImage) {
      alert("Vui lòng tải lên ảnh sản phẩm");
      return;
    }

    const scenario = SCENARIOS.find(s => s.id === state.selectedScenarioId);
    if (!scenario) return;

    // Get model description from file name or default
    const modelName = state.modelImages[0].name.split('.')[0].replace(/[_-]/g, ' ');
    
    // Get product description from file name or default
    const productName = state.productImage.name.split('.')[0].replace(/[_-]/g, ' ');

    // Initialize scenes
    const numScenes = scenario.scenes.length > 0 ? scenario.scenes.length : scenario.numScenes;
    const initialScenes: GeneratedScene[] = Array.from({ length: numScenes }).map((_, i) => {
      const template = scenario.scenes[i];
      
      if (!template) {
        // Fallback for empty scenarios (like the ones we haven't populated yet)
        return {
          templateId: i + 1,
          imageUrl: '',
          status: 'pending',
          prompt: `Scene ${i + 1} for ${scenario.name} - ${modelName} wearing ${productName}`,
          i2vPrompt: '',
          settings: { angle: 'Default', resolution: '2K' }
        };
      }
      
      // Fill prompt templates
      // We use a regex with 'g' flag to replace all occurrences
      const filledPrompt = template.imagePromptTemplate
        .replace(/{model_profile}/g, modelName)
        .replace(/{product_desc}/g, productName)
        .replace(/{packaging}/g, state.packagingType === 'box' ? 'cardboard box' : 'shipping package')
        .replace(/{background}/g, template.location || 'studio background')
        .replace(/{quality_tags}/g, '8k, photorealistic, cinematic lighting')
        .replace(/{neg_common}/g, template.negativePrompt || 'deformed, ugly, bad anatomy, text, watermark');

      const filledI2VPrompt = template.i2vPromptTemplate
        .replace(/{model_profile}/g, modelName)
        .replace(/{product_desc}/g, productName)
        .replace(/{packaging}/g, state.packagingType === 'box' ? 'cardboard box' : 'shipping package')
        .replace(/{neg_common}/g, 'deformed, ugly, morphing face');

      return {
        templateId: template.index,
        imageUrl: '',
        status: 'pending',
        prompt: filledPrompt,
        i2vPrompt: filledI2VPrompt,
        settings: {
          angle: template.shot,
          resolution: '2K'
        }
      };
    });

    setState(prev => ({
      ...prev,
      status: 'generating',
      generatedScenes: initialScenes
    }));

    if (mode === 'manual') {
      setState(prev => ({ ...prev, status: 'completed' }));
      return;
    }

    try {
      // Initialize Gemini API
      const ai = new GoogleGenAI({ apiKey: getNextApiKey() });
      
      // Prepare reference images
      const imageParts = [];
      if (state.modelImages.length > 0) {
        imageParts.push(await fileToGenerativePart(state.modelImages[0]));
      }
      if (state.productImage) {
        imageParts.push(await fileToGenerativePart(state.productImage));
      }

      // Generate scenes sequentially
      for (let i = 0; i < initialScenes.length; i++) {
        const scene = initialScenes[i];
        
        try {
          setState(prev => {
            const newScenes = [...prev.generatedScenes];
            newScenes[i] = { ...newScenes[i], status: 'processing' };
            return { ...prev, generatedScenes: newScenes };
          });

          // Construct prompt with images and text
          // Note: We prepend images to the prompt to serve as references
          const parts = [...imageParts, { text: scene.prompt }];

          const response = await ai.models.generateContent({
            model: state.apiSettings.model,
            contents: { parts },
            config: {
              imageConfig: {
                aspectRatio: '9:16',
              }
            }
          });

          // Extract image from response
          let imageUrl = '';
          if (response.candidates?.[0]?.content?.parts) {
            for (const part of response.candidates[0].content.parts) {
              if (part.inlineData) {
                imageUrl = `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
                break;
              }
            }
          }

          if (!imageUrl) {
            throw new Error("No image generated in response");
          }

          setState(prev => {
            const newScenes = [...prev.generatedScenes];
            newScenes[i] = {
              ...newScenes[i],
              status: 'completed',
              imageUrl: imageUrl
            };
            return {
              ...prev,
              progress: ((i + 1) / initialScenes.length) * 100,
              generatedScenes: newScenes
            };
          });

        } catch (error) {
          console.error(`Error generating scene ${i + 1}:`, error);
          setState(prev => {
            const newScenes = [...prev.generatedScenes];
            newScenes[i] = {
              ...newScenes[i],
              status: 'failed',
            };
            return { ...prev, generatedScenes: newScenes };
          });
        }
      }
    } catch (globalError) {
      console.error("Global generation initialization error:", globalError);
      alert("Failed to initialize AI generation. Please check your API key.");
    }

    setState(prev => ({ ...prev, status: 'completed' }));
  };

  const handleReset = () => {
    setState({
      ...INITIAL_STATE,
      modelImages: state.modelImages, // Keep uploaded files for convenience
      productImage: state.productImage,
      apiSettings: state.apiSettings // Keep current API settings
    });
  };

  return (
    <div className="min-h-screen bg-[#0f0f10] text-white p-4 md:p-8 font-sans selection:bg-orange-500/30">
      <div className="max-w-[1600px] mx-auto h-full">
        {/* Header - Only show on Create screen */}
        {state.status === 'idle' && (
          <header className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Fashion Campaign <span className="text-orange-500">AI Generator</span></h1>
              <p className="text-gray-500 text-sm mt-1">Tạo chiến dịch thời trang tự động với nhân vật nhất quán</p>
            </div>
            <div className="flex items-center gap-4">
              <button 
                onClick={() => setIsApiModalOpen(true)}
                className="px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs font-bold text-gray-300 hover:bg-white/10 hover:border-white/20 transition-all flex items-center gap-2 group"
              >
                <Settings size={14} className="group-hover:rotate-90 transition-transform duration-500" />
                API SETTINGS
              </button>
            </div>
          </header>
        )}

        <ApiSettingsModal 
          isOpen={isApiModalOpen}
          onClose={() => setIsApiModalOpen(false)}
          settings={state.apiSettings}
          onSave={handleSaveApiSettings}
        />

        <AnimatePresence mode="wait">
          {state.status === 'idle' ? (
            <motion.div
              key="create"
              exit={{ opacity: 0, y: -20 }}
              className="h-[calc(100vh-140px)]"
            >
              <CreateCampaignView 
                state={state}
                onUpdate={updateState}
                onGenerate={handleGenerate}
              />
            </motion.div>
          ) : (
            <motion.div
              key="results"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="h-full"
            >
              <CampaignResultsView 
                state={state}
                onBack={handleReset}
                onRegenerate={handleRegenerateScene}
                onAdjust={handleAdjustScene}
                onUpdatePrompt={handleUpdatePrompt}
                onRetryFailed={handleRetryFailed}
                onGenerateAll={handleGenerateAll}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
