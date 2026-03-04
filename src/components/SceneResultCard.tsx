import React, { useState, useEffect } from 'react';
import { GeneratedScene } from '../types';
import { cn } from '../lib/utils';
import { Copy, RefreshCw, Settings2, Check, Video, Image as ImageIcon, Wand2 } from 'lucide-react';

interface SceneResultCardProps {
  scene: GeneratedScene;
  index: number;
  onRegenerate: () => void;
  onAdjust: (newPrompt: string) => void;
  onGenerateWithPrompt: (newPrompt: string) => void;
}

export const SceneResultCard: React.FC<SceneResultCardProps> = ({ 
  scene, 
  index,
  onRegenerate,
  onAdjust,
  onGenerateWithPrompt
}) => {
  const [copied, setCopied] = useState(false);
  const [localPrompt, setLocalPrompt] = useState(scene.prompt);

  useEffect(() => {
    setLocalPrompt(scene.prompt);
  }, [scene.prompt]);

  const handleCopy = () => {
    navigator.clipboard.writeText(scene.i2vPrompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePromptBlur = () => {
    if (localPrompt !== scene.prompt) {
      onAdjust(localPrompt);
    }
  };

  return (
    <div className="bg-[#151516] border border-white/10 rounded-xl overflow-hidden flex flex-col h-full">
      {/* Header */}
      <div className="px-4 py-3 border-b border-white/5 flex items-center justify-between bg-white/5">
        <div className="flex items-center gap-3">
          <span className="w-6 h-6 rounded bg-[#2a2a2a] text-[#d4d4d4] text-xs font-mono flex items-center justify-center border border-white/10">
            {index + 1}
          </span>
          <span className="text-xs font-bold text-gray-300 uppercase tracking-wider">
            SCENE {index + 1}
          </span>
        </div>
        {scene.status === 'completed' && (
          <span className="px-2 py-1 rounded-full bg-green-500/10 text-green-500 text-[10px] font-bold uppercase tracking-wide border border-green-500/20">
            Hoàn tất
          </span>
        )}
        {scene.status === 'failed' && (
          <span className="px-2 py-1 rounded-full bg-red-500/10 text-red-500 text-[10px] font-bold uppercase tracking-wide border border-red-500/20">
            Thất bại
          </span>
        )}
        {scene.status === 'pending' && (
          <span className="px-2 py-1 rounded-full bg-blue-500/10 text-blue-500 text-[10px] font-bold uppercase tracking-wide border border-blue-500/20">
            Chờ tạo
          </span>
        )}
      </div>

      {/* Image Area */}
      <div className="relative aspect-[3/4] bg-black group">
        {scene.status === 'completed' ? (
          <img 
            src={scene.imageUrl} 
            alt={`Scene ${index + 1}`} 
            className="w-full h-full object-cover"
          />
        ) : scene.status === 'failed' ? (
           <div className="w-full h-full flex flex-col items-center justify-center text-red-500 gap-3 bg-red-500/5">
            <span className="text-xs uppercase tracking-widest font-bold">Lỗi tạo ảnh</span>
            <button 
              onClick={onRegenerate}
              className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-colors shadow-lg shadow-red-900/20"
            >
              Thử lại
            </button>
          </div>
        ) : scene.status === 'pending' ? (
          <div className="w-full h-full flex flex-col items-center justify-center text-gray-500 gap-4 bg-white/5">
            <div className="w-12 h-12 rounded-full bg-orange-500/10 flex items-center justify-center text-orange-500 border border-orange-500/20">
              <ImageIcon size={24} />
            </div>
            <button 
              onClick={onRegenerate}
              className="px-6 py-3 bg-orange-600 hover:bg-orange-500 text-white rounded-xl text-xs font-bold uppercase tracking-widest transition-all shadow-lg shadow-orange-900/20 flex items-center gap-2"
            >
              <Wand2 size={16} />
              Tạo ảnh
            </button>
          </div>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-gray-500 gap-3">
            <div className="w-8 h-8 border-2 border-white/20 border-t-orange-500 rounded-full animate-spin" />
            <span className="text-xs uppercase tracking-widest">Generating...</span>
          </div>
        )}
        
        {/* Overlay Controls */}
        {(scene.status === 'completed' || scene.status === 'failed') && (
          <div className="absolute top-2 right-2 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
             <button 
               onClick={onRegenerate}
               className="p-2 bg-black/60 backdrop-blur-md rounded-lg text-white hover:bg-orange-500 transition-colors tooltip-trigger"
               title="Tạo lại"
             >
               <RefreshCw size={14} />
             </button>
          </div>
        )}
      </div>

      {/* Prompt Area */}
      <div className="p-4 space-y-4 flex-1 flex flex-col bg-[#0f0f10]">
        {/* Image Prompt */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-orange-500/80">
              <ImageIcon size={14} />
              <span className="text-[10px] font-bold uppercase tracking-wider">Image Prompt</span>
            </div>
            {(scene.status === 'completed' || scene.status === 'failed') && (
              <button 
                onClick={() => onGenerateWithPrompt(localPrompt)}
                className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded bg-orange-500/10 text-orange-500 hover:bg-orange-500/20 transition-colors"
              >
                <Wand2 size={12} />
                Tạo lại với prompt tùy chỉnh
              </button>
            )}
          </div>
          <textarea 
            value={localPrompt}
            onChange={(e) => setLocalPrompt(e.target.value)}
            onBlur={handlePromptBlur}
            placeholder="Nhập prompt ảnh vào đây..."
            className="w-full h-24 bg-[#1a1a1a] border border-white/5 rounded-lg p-3 text-[11px] text-gray-300 font-sans resize-none focus:outline-none focus:border-orange-500/30 leading-relaxed custom-scrollbar transition-colors"
          />
        </div>

        {/* I2V Prompt */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-blue-500/80">
              <Video size={14} />
              <span className="text-[10px] font-bold uppercase tracking-wider">I2V Prompt</span>
            </div>
            <button 
              onClick={handleCopy}
              className={cn(
                "flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded transition-colors",
                copied ? "bg-green-500/20 text-green-500" : "bg-white/5 text-gray-400 hover:text-white hover:bg-white/10"
              )}
            >
              {copied ? <Check size={12} /> : <Copy size={12} />}
              {copied ? "Copied" : "Sao chép"}
            </button>
          </div>
          
          <div className="relative">
            <textarea 
              readOnly
              value={scene.i2vPrompt}
              className="w-full h-20 bg-[#1a1a1a] border border-white/5 rounded-lg p-3 text-[11px] text-gray-500 font-mono resize-none focus:outline-none leading-relaxed custom-scrollbar"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
