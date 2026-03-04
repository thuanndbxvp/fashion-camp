import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Key, Cpu, Save, AlertCircle, ExternalLink, Plus, Trash2 } from 'lucide-react';

interface ApiSettings {
  apiKeys: string[];
  model: string;
}

interface ApiSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: ApiSettings;
  onSave: (settings: ApiSettings) => void;
}

const MODELS = [
  { id: 'gemini-2.5-flash-image', name: 'Gemini 2.5 Flash Image (Default)', description: 'Fast and reliable for most tasks.' },
  { id: 'gemini-3.1-flash-image-preview', name: 'Gemini 3.1 Flash Image Preview', description: 'Higher quality, supports custom resolutions.' },
  { id: 'gemini-3-pro-image-preview', name: 'Gemini 3 Pro Image Preview', description: 'Best quality for complex scenes.' },
];

export const ApiSettingsModal: React.FC<ApiSettingsModalProps> = ({ isOpen, onClose, settings, onSave }) => {
  const [localSettings, setLocalSettings] = useState<ApiSettings>(settings);
  const [showKeys, setShowKeys] = useState<boolean[]>([]);

  useEffect(() => {
    setLocalSettings(settings);
    setShowKeys(new Array(settings.apiKeys.length).fill(false));
  }, [settings]);

  const handleSave = () => {
    // Filter out empty keys
    const filteredKeys = localSettings.apiKeys.filter(key => key.trim() !== '');
    onSave({ ...localSettings, apiKeys: filteredKeys });
    onClose();
  };

  const addKey = () => {
    setLocalSettings({
      ...localSettings,
      apiKeys: [...localSettings.apiKeys, '']
    });
    setShowKeys([...showKeys, false]);
  };

  const removeKey = (index: number) => {
    const newKeys = [...localSettings.apiKeys];
    newKeys.splice(index, 1);
    setLocalSettings({ ...localSettings, apiKeys: newKeys });
    
    const newShowKeys = [...showKeys];
    newShowKeys.splice(index, 1);
    setShowKeys(newShowKeys);
  };

  const updateKey = (index: number, value: string) => {
    const newKeys = [...localSettings.apiKeys];
    newKeys[index] = value;
    setLocalSettings({ ...localSettings, apiKeys: newKeys });
  };

  const toggleShowKey = (index: number) => {
    const newShowKeys = [...showKeys];
    newShowKeys[index] = !newShowKeys[index];
    setShowKeys(newShowKeys);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
          />

          {/* Modal Content */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-lg bg-[#1a1a1c] border border-white/10 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
          >
            <div className="p-6 border-b border-white/10 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-orange-500/10 flex items-center justify-center text-orange-500">
                  <Key size={20} />
                </div>
                <div>
                  <h2 className="text-xl font-bold">API Settings</h2>
                  <p className="text-xs text-gray-500">Cấu hình Gemini API và Model</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-white/5 rounded-lg transition-colors text-gray-400 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6 space-y-6 overflow-y-auto">
              {/* API Keys Section */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-gray-400 flex items-center gap-2">
                    Gemini API Keys (Xoay vòng)
                    <a 
                      href="https://aistudio.google.com/app/apikey" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-orange-500 hover:underline flex items-center gap-1 text-[10px]"
                    >
                      Lấy Key tại đây <ExternalLink size={10} />
                    </a>
                  </label>
                  <button
                    onClick={addKey}
                    className="flex items-center gap-1.5 text-[10px] font-bold text-orange-500 hover:text-orange-400 transition-colors px-2 py-1 rounded-lg bg-orange-500/10 border border-orange-500/20"
                  >
                    <Plus size={12} /> THÊM KEY
                  </button>
                </div>

                <div className="space-y-2">
                  {localSettings.apiKeys.length === 0 ? (
                    <div className="p-4 rounded-xl border border-dashed border-white/10 text-center">
                      <p className="text-xs text-gray-500 italic">Chưa có API Key nào được thêm.</p>
                    </div>
                  ) : (
                    localSettings.apiKeys.map((key, index) => (
                      <div key={index} className="flex gap-2">
                        <div className="relative flex-1">
                          <input
                            type={showKeys[index] ? "text" : "password"}
                            value={key}
                            onChange={(e) => updateKey(index, e.target.value)}
                            placeholder={`API Key #${index + 1}`}
                            className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-orange-500/50 transition-colors pr-12"
                          />
                          <button
                            type="button"
                            onClick={() => toggleShowKey(index)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 text-xs font-medium"
                          >
                            {showKeys[index] ? "Ẩn" : "Hiện"}
                          </button>
                        </div>
                        <button
                          onClick={() => removeKey(index)}
                          className="p-2.5 text-gray-500 hover:text-red-500 hover:bg-red-500/10 rounded-xl border border-white/10 transition-all"
                          title="Xóa Key"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    ))
                  )}
                </div>
                
                <p className="text-[10px] text-gray-500 flex items-start gap-1.5 mt-1">
                  <AlertCircle size={12} className="shrink-0 mt-0.5" />
                  Hệ thống sẽ tự động xoay vòng giữa các Key bạn đã nhập để tránh giới hạn băng thông.
                </p>
              </div>

              {/* Model Selection Section */}
              <div className="space-y-3">
                <label className="text-sm font-medium text-gray-400 flex items-center gap-2">
                  <Cpu size={14} />
                  Chọn Model Gemini
                </label>
                <div className="grid gap-2">
                  {MODELS.map((model) => (
                    <button
                      key={model.id}
                      onClick={() => setLocalSettings({ ...localSettings, model: model.id })}
                      className={`text-left p-3 rounded-xl border transition-all ${
                        localSettings.model === model.id
                          ? 'bg-orange-500/10 border-orange-500/50 ring-1 ring-orange-500/50'
                          : 'bg-white/5 border-white/5 hover:border-white/10'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className={`text-sm font-bold ${localSettings.model === model.id ? 'text-orange-500' : 'text-white'}`}>
                          {model.name}
                        </span>
                        {localSettings.model === model.id && (
                          <div className="w-2 h-2 rounded-full bg-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.8)]" />
                        )}
                      </div>
                      <p className="text-[10px] text-gray-500 leading-relaxed">
                        {model.description}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-6 bg-black/20 border-t border-white/10 flex gap-3 shrink-0">
              <button
                onClick={onClose}
                className="flex-1 px-4 py-2.5 rounded-xl border border-white/10 text-sm font-medium hover:bg-white/5 transition-colors"
              >
                Hủy
              </button>
              <button
                onClick={handleSave}
                className="flex-1 px-4 py-2.5 rounded-xl bg-orange-500 text-white text-sm font-bold hover:bg-orange-600 transition-colors flex items-center justify-center gap-2"
              >
                <Save size={16} />
                Lưu Cấu Hình
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
