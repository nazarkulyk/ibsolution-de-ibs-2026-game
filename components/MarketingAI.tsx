import React, { useState } from 'react';
import { Button } from './Button';
import { generateMarketingImage } from '../services/geminiService';
import { ImageSize } from '../types';

interface MarketingAIProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (url: string) => void;
}

export const MarketingAI: React.FC<MarketingAIProps> = ({ isOpen, onClose, onSuccess }) => {
  const [prompt, setPrompt] = useState('');
  const [size, setSize] = useState<ImageSize>('1K');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleGenerate = async () => {
    if (!prompt) return;
    setLoading(true);
    setError(null);
    setPreview(null);

    try {
      const imageUrl = await generateMarketingImage(prompt, size);
      setPreview(imageUrl);
      onSuccess(imageUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate image");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-80 p-4">
      <div className="bg-gray-800 pixel-border p-6 max-w-lg w-full relative shadow-2xl shadow-blue-900/20">
        <button 
          onClick={onClose}
          className="absolute top-2 right-2 text-gray-400 hover:text-white"
        >
          X
        </button>
        
        <h2 className="text-xl font-bold text-blue-400 mb-4 uppercase tracking-widest border-b border-gray-600 pb-2">
          Marketing AI Studio
        </h2>
        
        <div className="space-y-4">
          <div>
            <label className="block text-xs uppercase text-gray-400 mb-1">Concept Prompt</label>
            <textarea 
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="w-full bg-black border border-gray-600 text-green-400 font-mono p-2 h-24 text-sm focus:border-blue-500 focus:outline-none"
              placeholder="e.g. A dystopian office building with neon lights..."
            />
          </div>

          <div>
            <label className="block text-xs uppercase text-gray-400 mb-1">Resolution Output</label>
            <div className="flex gap-2">
              {(['1K', '2K', '4K'] as ImageSize[]).map((s) => (
                <button
                  key={s}
                  onClick={() => setSize(s)}
                  className={`flex-1 py-1 px-2 text-xs border ${
                    size === s 
                      ? 'bg-blue-600 border-blue-400 text-white' 
                      : 'bg-gray-700 border-gray-600 text-gray-400 hover:bg-gray-600'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="bg-red-900/50 text-red-200 text-xs p-2 border border-red-800">
              ERROR: {error}
            </div>
          )}

          {preview && (
            <div className="border border-gray-600 bg-black p-1">
               <img src={preview} alt="Generated" className="w-full h-auto block" />
            </div>
          )}

          <div className="flex justify-end pt-2">
             <Button 
               variant="primary" 
               onClick={handleGenerate} 
               disabled={loading || !prompt}
               className="w-full"
             >
               {loading ? 'Processing...' : 'Generate Asset'}
             </Button>
          </div>
        </div>
      </div>
    </div>
  );
};