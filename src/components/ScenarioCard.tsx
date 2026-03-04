import React from 'react';
import { ScenarioTemplate } from '../types';
import { cn } from '../lib/utils';
import * as Icons from 'lucide-react';
import { LucideIcon } from 'lucide-react';

interface ScenarioCardProps {
  scenario: ScenarioTemplate;
  isSelected: boolean;
  onSelect: (id: string) => void;
}

export const ScenarioCard: React.FC<ScenarioCardProps> = ({
  scenario,
  isSelected,
  onSelect
}) => {
  // Dynamically get icon component
  const IconComponent = (Icons[scenario.icon as keyof typeof Icons] || Icons.HelpCircle) as LucideIcon;

  return (
    <div
      onClick={() => onSelect(scenario.id)}
      className={cn(
        "relative p-4 rounded-xl border transition-all duration-200 cursor-pointer flex items-start gap-4 group",
        isSelected 
          ? "border-orange-500 bg-orange-500/10" 
          : "border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/10"
      )}
    >
      <div className={cn(
        "w-10 h-10 rounded-lg flex items-center justify-center shrink-0 transition-colors",
        isSelected ? "bg-orange-500 text-white" : "bg-white/10 text-gray-400 group-hover:text-white"
      )}>
        <IconComponent size={20} />
      </div>
      
      <div className="flex-1 min-w-0">
        <h3 className={cn(
          "font-medium text-sm truncate",
          isSelected ? "text-orange-500" : "text-gray-200"
        )}>
          {scenario.name.toUpperCase()}
        </h3>
        <p className="text-xs text-gray-500 mt-1 line-clamp-2 leading-relaxed">
          {scenario.shortIntro}
        </p>
      </div>

      {isSelected && (
        <div className="absolute top-4 right-4 text-orange-500">
          <Icons.CheckCircle2 size={18} />
        </div>
      )}
    </div>
  );
};
