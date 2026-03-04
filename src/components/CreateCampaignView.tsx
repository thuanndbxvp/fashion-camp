import React from 'react';
import { FileUpload } from './FileUpload';
import { ScenarioCard } from './ScenarioCard';
import { SCENARIOS } from '../data/scenarios';
import { CampaignState } from '../types';
import { Package, Box, Wand2, PenTool, Sparkles } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';

interface CreateCampaignViewProps {
  state: CampaignState;
  onUpdate: (updates: Partial<CampaignState>) => void;
  onGenerate: (mode: 'auto' | 'manual') => void;
}

export const CreateCampaignView: React.FC<CreateCampaignViewProps> = ({
  state,
  onUpdate,
  onGenerate
}) => {
  return (
    <div className="flex flex-col h-full gap-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 min-h-0">
        {/* Column 1: Model */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex flex-col gap-6 h-full min-h-0"
        >
          <div className="flex items-center gap-3 text-gray-400 uppercase text-xs font-bold tracking-widest mb-2 shrink-0">
            <span className="w-6 h-6 rounded-full border border-white/20 flex items-center justify-center text-[10px]">1</span>
            Người mẫu
          </div>
          
          <div className="flex-1 bg-[#151516] rounded-2xl border border-white/5 p-6 flex flex-col gap-4 min-h-0">
            <FileUpload 
              label="TẢI ẢNH MẪU" 
              description="Upload 1 hoặc nhiều ảnh để tăng độ giống"
              multiple 
              onFilesSelected={(files) => onUpdate({ modelImages: files })}
              className="h-64 shrink-0"
            />
            
            <div className="mt-auto p-4 bg-blue-500/10 border border-blue-500/20 rounded-xl shrink-0">
              <h4 className="text-blue-400 text-xs font-bold uppercase mb-2">Pro Tip</h4>
              <p className="text-gray-400 text-xs leading-relaxed">
                Sử dụng ảnh rõ mặt, ánh sáng tốt để AI học được đặc điểm khuôn mặt tốt nhất.
              </p>
            </div>
          </div>
        </motion.div>

        {/* Column 2: Product */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex flex-col gap-6 h-full min-h-0"
        >
          <div className="flex items-center gap-3 text-gray-400 uppercase text-xs font-bold tracking-widest mb-2 shrink-0">
            <span className="w-6 h-6 rounded-full border border-white/20 flex items-center justify-center text-[10px]">2</span>
            Sản phẩm
          </div>

          <div className="flex-1 bg-[#151516] rounded-2xl border border-white/5 p-6 flex flex-col gap-6 min-h-0">
            <FileUpload 
              label="TẢI ẢNH SẢN PHẨM" 
              description="PNG, JPG (Max 5MB)"
              onFilesSelected={(files) => onUpdate({ productImage: files[0] })}
              className="h-64 shrink-0"
            />

            <div className="space-y-3 shrink-0">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Loại bao bì</label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={() => onUpdate({ packagingType: 'package' })}
                  className={cn(
                    "flex flex-col items-center justify-center gap-3 p-4 rounded-xl border transition-all",
                    state.packagingType === 'package' 
                      ? "border-orange-500 bg-orange-500/10 text-orange-500" 
                      : "border-white/10 bg-white/5 text-gray-400 hover:bg-white/10"
                  )}
                >
                  <Package size={24} />
                  <span className="text-xs font-bold uppercase">Gói hàng <br/><span className="text-[10px] opacity-70 normal-case font-normal">(khi giao hàng)</span></span>
                </button>
                <button
                  onClick={() => onUpdate({ packagingType: 'box' })}
                  className={cn(
                    "flex flex-col items-center justify-center gap-3 p-4 rounded-xl border transition-all text-center",
                    state.packagingType === 'box' 
                      ? "border-orange-500 bg-orange-500/10 text-orange-500" 
                      : "border-white/10 bg-white/5 text-gray-400 hover:bg-white/10"
                  )}
                >
                  <Box size={24} />
                  <span className="text-xs font-bold uppercase">Hộp hàng <br/><span className="text-[10px] opacity-70 normal-case font-normal">(khi giao hàng)</span></span>
                </button>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Column 3: Scenario */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="flex flex-col gap-6 h-full min-h-0"
        >
          <div className="flex items-center gap-3 text-gray-400 uppercase text-xs font-bold tracking-widest mb-2 shrink-0">
            <span className="w-6 h-6 rounded-full border border-white/20 flex items-center justify-center text-[10px]">3</span>
            Kịch bản
          </div>

          <div className="flex-1 bg-[#151516] rounded-2xl border border-white/5 p-6 flex flex-col gap-6 overflow-hidden min-h-0">
            <div className="flex-1 overflow-y-auto pr-2 space-y-3 -mr-2">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider sticky top-0 bg-[#151516] py-2 z-10 block">
                Chọn kịch bản
              </label>
              {SCENARIOS.map(scenario => (
                <ScenarioCard 
                  key={scenario.id}
                  scenario={scenario}
                  isSelected={state.selectedScenarioId === scenario.id}
                  onSelect={(id) => onUpdate({ selectedScenarioId: id })}
                />
              ))}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Footer Actions */}
      <div className="flex flex-col sm:flex-row gap-4 mt-auto shrink-0">
        <button 
          onClick={() => onGenerate('manual')}
          className="flex-1 py-4 rounded-xl border border-white/10 bg-[#1a1a1a] text-gray-400 font-bold uppercase tracking-widest hover:bg-white/5 hover:text-white transition-all flex items-center justify-center gap-3"
        >
          <PenTool size={18} />
          Tạo thủ công
        </button>
        <button 
          onClick={() => onGenerate('auto')}
          className="flex-[2] py-4 rounded-xl bg-gradient-to-r from-orange-600 to-orange-500 text-white font-bold uppercase tracking-widest hover:from-orange-500 hover:to-orange-400 transition-all shadow-lg shadow-orange-900/20 flex items-center justify-center gap-3"
        >
          <Wand2 size={18} />
          Tạo tự động
        </button>
      </div>
    </div>
  );
};
