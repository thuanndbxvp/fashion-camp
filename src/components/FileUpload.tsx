import React, { useRef, useState } from 'react';
import { Upload, X, Image as ImageIcon, Maximize2 } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

interface FileUploadProps {
  label: string;
  accept?: string;
  multiple?: boolean;
  maxSizeMB?: number;
  onFilesSelected: (files: File[]) => void;
  className?: string;
  description?: string;
}

export const FileUpload: React.FC<FileUploadProps> = ({
  label,
  accept = "image/png, image/jpeg",
  multiple = false,
  maxSizeMB = 5,
  onFilesSelected,
  className,
  description
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const [previews, setPreviews] = useState<string[]>([]);
  const [selectedPreview, setSelectedPreview] = useState<string | null>(null);

  const handleFiles = (files: FileList | null) => {
    if (!files) return;
    
    const validFiles: File[] = [];
    const newPreviews: string[] = [];

    Array.from(files).forEach(file => {
      if (file.size > maxSizeMB * 1024 * 1024) {
        alert(`File ${file.name} is too large (max ${maxSizeMB}MB)`);
        return;
      }
      validFiles.push(file);
      newPreviews.push(URL.createObjectURL(file));
    });

    if (validFiles.length > 0) {
      setPreviews(prev => multiple ? [...prev, ...newPreviews] : newPreviews);
      onFilesSelected(validFiles);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    handleFiles(e.dataTransfer.files);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
  };

  const removeFile = (index: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setPreviews(prev => prev.filter((_, i) => i !== index));
    // Note: In a real app we'd also need to notify parent to remove file from state
  };

  return (
    <>
      <div className={cn("w-full", className)}>
        <div 
          className={cn(
            "relative border-2 border-dashed rounded-xl p-6 transition-all duration-200 cursor-pointer group h-full flex flex-col",
            dragActive ? "border-orange-500 bg-orange-500/10" : "border-white/10 hover:border-white/20 hover:bg-white/5",
            previews.length > 0 ? "bg-white/5" : ""
          )}
          onDragEnter={handleDragOver}
          onDragLeave={handleDragLeave}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
        >
          <input
            ref={inputRef}
            type="file"
            className="hidden"
            accept={accept}
            multiple={multiple}
            onChange={(e) => handleFiles(e.target.files)}
          />

          {previews.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center space-y-3 py-4 m-auto">
              <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center group-hover:scale-110 transition-transform">
                {label.toLowerCase().includes('sản phẩm') ? (
                  <div className="text-green-500"><ImageIcon size={24} /></div>
                ) : (
                  <Upload className="text-gray-400 group-hover:text-white" size={24} />
                )}
              </div>
              <div>
                <p className="font-medium text-white">{label}</p>
                {description && <p className="text-xs text-gray-500 mt-1">{description}</p>}
              </div>
            </div>
          ) : (
            <div className={cn("grid gap-2 w-full h-full", multiple ? "grid-cols-2 auto-rows-min" : "grid-cols-1 h-full")}>
              {previews.map((src, idx) => (
                <div 
                  key={idx} 
                  className={cn(
                    "relative rounded-lg overflow-hidden group/img bg-black/20",
                    multiple ? "aspect-square" : "h-full w-full"
                  )}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedPreview(src);
                  }}
                >
                  <img 
                    src={src} 
                    alt="Preview" 
                    className="w-full h-full object-contain" 
                  />
                  
                  <div className="absolute inset-0 bg-black/0 group-hover/img:bg-black/20 transition-colors pointer-events-none" />
                  
                  <button 
                    onClick={(e) => removeFile(idx, e)}
                    className="absolute top-2 right-2 p-1.5 bg-black/50 rounded-full text-white opacity-0 group-hover/img:opacity-100 transition-opacity hover:bg-red-500 z-10"
                  >
                    <X size={14} />
                  </button>

                  <div className="absolute bottom-2 right-2 p-1.5 bg-black/50 rounded-full text-white opacity-0 group-hover/img:opacity-100 transition-opacity z-10 pointer-events-none">
                    <Maximize2 size={14} />
                  </div>
                </div>
              ))}
              {multiple && (
                <div className="aspect-square rounded-lg border border-dashed border-white/20 flex items-center justify-center hover:bg-white/5 transition-colors">
                  <Upload size={20} className="text-gray-500" />
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Full Screen Preview Modal */}
      <AnimatePresence>
        {selectedPreview && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 md:p-8"
            onClick={() => setSelectedPreview(null)}
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative max-w-full max-h-full bg-white rounded-xl overflow-hidden shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <button 
                onClick={() => setSelectedPreview(null)}
                className="absolute top-4 right-4 p-2 bg-black/50 hover:bg-black/70 rounded-full text-white transition-colors z-10"
              >
                <X size={20} />
              </button>
              <img 
                src={selectedPreview} 
                alt="Full Preview" 
                className="max-w-[90vw] max-h-[90vh] object-contain block" 
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
