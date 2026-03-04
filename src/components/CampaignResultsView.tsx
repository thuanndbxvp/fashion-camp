import React from 'react';
import { CampaignState } from '../types';
import { SceneResultCard } from './SceneResultCard';
import { Download, FileText, ArrowLeft, CheckCircle2, RefreshCw, Wand2 } from 'lucide-react';
import { motion } from 'motion/react';
import { SCENARIOS } from '../data/scenarios';

interface CampaignResultsViewProps {
  state: CampaignState;
  onBack: () => void;
  onRegenerate: (index: number) => void;
  onAdjust: (index: number, newPrompt: string) => void;
  onUpdatePrompt: (index: number, newPrompt: string) => void;
  onRetryFailed: () => void;
  onGenerateAll: () => void;
}

export const CampaignResultsView: React.FC<CampaignResultsViewProps> = ({ 
  state, 
  onBack,
  onRegenerate,
  onAdjust,
  onUpdatePrompt,
  onRetryFailed,
  onGenerateAll
}) => {
  const scenario = SCENARIOS.find(s => s.id === state.selectedScenarioId);
  const completedCount = state.generatedScenes.filter(s => s.status === 'completed').length;
  const failedCount = state.generatedScenes.filter(s => s.status === 'failed').length;
  const pendingCount = state.generatedScenes.filter(s => s.status === 'pending').length;
  const isProcessing = state.generatedScenes.some(s => s.status === 'processing');

  return (
    <div className="flex flex-col h-full gap-8">
      {/* Header Section */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-[#151516] border border-white/5 rounded-3xl p-8 relative overflow-hidden"
      >
        {/* Background Glow */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-orange-500/5 rounded-full blur-[100px] pointer-events-none -translate-y-1/2 translate-x-1/4" />

        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-4">
            <span className="px-3 py-1 rounded-full border border-orange-500/30 bg-orange-500/10 text-orange-500 text-[10px] font-bold uppercase tracking-widest">
              Chiến dịch đã sẵn sàng
            </span>
          </div>
          
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4 tracking-tight">
            KẾT QUẢ <span className="text-orange-500">CHIẾN DỊCH</span>
          </h1>
          
          <p className="text-gray-400 max-w-2xl text-lg font-light leading-relaxed mb-8">
            Hệ thống đã hoàn tất xử lý kịch bản <strong className="text-white">"{scenario?.name}"</strong>. 
            Dưới đây là các bước chi tiết đã được tạo ra bởi AI.
          </p>

          <div className="flex flex-wrap gap-4">
            <button 
              onClick={onBack}
              className="px-6 py-3 rounded-xl border border-white/10 bg-transparent text-white font-bold text-xs uppercase tracking-widest hover:bg-white/5 transition-colors"
            >
              Tạo chiến dịch mới
            </button>
            <button className="px-6 py-3 rounded-xl bg-orange-600 text-white font-bold text-xs uppercase tracking-widest hover:bg-orange-500 transition-colors flex items-center gap-2 shadow-lg shadow-orange-900/20">
              <Download size={16} />
              Tải ZIP ảnh
            </button>
            <button className="px-6 py-3 rounded-xl bg-blue-600 text-white font-bold text-xs uppercase tracking-widest hover:bg-blue-500 transition-colors flex items-center gap-2 shadow-lg shadow-blue-900/20">
              <FileText size={16} />
              Tải Text Prompt
            </button>
            {pendingCount > 0 && !isProcessing && (
              <button 
                onClick={onGenerateAll}
                className="px-6 py-3 rounded-xl bg-orange-600 text-white font-bold text-xs uppercase tracking-widest hover:bg-orange-500 transition-colors flex items-center gap-2 shadow-lg shadow-orange-900/20"
              >
                <Wand2 size={16} />
                Tạo tất cả ảnh ({pendingCount})
              </button>
            )}
            {failedCount > 0 && !isProcessing && pendingCount === 0 && (
              <button 
                onClick={onRetryFailed}
                className="px-6 py-3 rounded-xl bg-red-600 text-white font-bold text-xs uppercase tracking-widest hover:bg-red-500 transition-colors flex items-center gap-2 shadow-lg shadow-red-900/20"
              >
                <RefreshCw size={16} />
                Tạo lại các ảnh bị lỗi ({failedCount})
              </button>
            )}
            <div className="px-6 py-3 rounded-xl border border-green-500/20 bg-green-500/5 text-green-500 font-bold text-xs uppercase tracking-widest flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              {completedCount}/10 Ảnh hoàn tất
            </div>
          </div>
        </div>
      </motion.div>

      {/* Grid of Scenes */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 pb-12">
        {state.generatedScenes.map((scene, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: idx * 0.1 }}
          >
            <SceneResultCard 
              scene={scene} 
              index={idx} 
              onRegenerate={() => onRegenerate(idx)}
              onAdjust={(newPrompt) => onUpdatePrompt(idx, newPrompt)}
              onGenerateWithPrompt={(newPrompt) => onAdjust(idx, newPrompt)}
            />
          </motion.div>
        ))}
      </div>
    </div>
  );
};
