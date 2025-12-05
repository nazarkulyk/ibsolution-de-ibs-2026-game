import React, { useState } from 'react';
import { Button } from './Button';
import { generateMarketingImage, getStrategicAdvice } from '../services/geminiService';
import { ImageSize, GameState } from '../types';
import { Bot, Image as ImageIcon, BrainCircuit, X, MessageSquare, Loader2 } from 'lucide-react';

interface CorporateAIProps {
  isOpen: boolean;
  onClose: () => void;
  onImageSuccess: (url: string) => void;
  gameState: GameState;
}

export const CorporateAI: React.FC<CorporateAIProps> = ({ isOpen, onClose, onImageSuccess, gameState }) => {
  const [mode, setMode] = useState<'image' | 'strategy'>('image');
  const [prompt, setPrompt] = useState('');
  const [size, setSize] = useState<ImageSize>('1K');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [advice, setAdvice] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleGenerate = async () => {
    if (!prompt) return;
    setLoading(true);
    setError(null);
    setPreview(null);
    setAdvice(null);

    try {
      if (mode === 'image') {
        const imageUrl = await generateMarketingImage(prompt, size);
        setPreview(imageUrl);
        onImageSuccess(imageUrl);
      } else {
        const contextSummary = `
          Tag: ${gameState.day}
          Budget: ${gameState.money}
          Projekte: ${gameState.projects}
          Mitarbeiter Anzahl: ${gameState.staff.length}
          Letztes Ereignis: ${gameState.events[gameState.events.length - 1]?.message || 'Keines'}
        `;
        const result = await getStrategicAdvice(prompt, contextSummary);
        setAdvice(result);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Operation fehlgeschlagen");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm p-4">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-2xl relative shadow-2xl shadow-cyan-900/20 rounded-lg overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="bg-slate-800 p-4 border-b border-slate-700 flex justify-between items-center shrink-0">
          <div className="flex items-center gap-2 text-cyan-400">
            <Bot size={24} />
            <h2 className="text-xl font-bold uppercase tracking-widest font-mono">Corporate Intelligence</h2>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <X size={24} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-700 shrink-0">
          <button 
            onClick={() => setMode('image')}
            className={`flex-1 py-3 px-4 flex items-center justify-center gap-2 transition-colors ${mode === 'image' ? 'bg-slate-800 text-cyan-400 border-b-2 border-cyan-400' : 'text-slate-500 hover:bg-slate-800/50'}`}
          >
            <ImageIcon size={18} />
            <span className="font-mono text-sm font-bold uppercase">Marketing Assets</span>
          </button>
          <button 
            onClick={() => setMode('strategy')}
            className={`flex-1 py-3 px-4 flex items-center justify-center gap-2 transition-colors ${mode === 'strategy' ? 'bg-slate-800 text-purple-400 border-b-2 border-purple-400' : 'text-slate-500 hover:bg-slate-800/50'}`}
          >
            <BrainCircuit size={18} />
            <span className="font-mono text-sm font-bold uppercase">Strategie Berater</span>
          </button>
        </div>
        
        {/* Content */}
        <div className="p-6 flex-1 overflow-y-auto custom-scrollbar">
          <div className="space-y-4">
            <div>
              <label className="block text-xs uppercase text-slate-400 mb-2 font-mono">
                {mode === 'image' ? 'Visueller Konzept-Prompt' : 'Strategische Anfrage'}
              </label>
              <textarea 
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 text-slate-200 font-mono p-3 h-32 text-sm focus:border-cyan-500 focus:outline-none rounded resize-none"
                placeholder={mode === 'image' ? "z.B. Ein dystopisches Bürogebäude mit Neonlichtern..." : "z.B. Wie maximiere ich den Profit ohne mehr Personal?"}
              />
            </div>

            {mode === 'image' && (
              <div>
                <label className="block text-xs uppercase text-slate-400 mb-2 font-mono">Auflösung</label>
                <div className="flex gap-2">
                  {(['1K', '2K', '4K'] as ImageSize[]).map((s) => (
                    <button
                      key={s}
                      onClick={() => setSize(s)}
                      className={`flex-1 py-2 px-3 text-xs font-mono border rounded transition-all ${
                        size === s 
                          ? 'bg-cyan-900/30 border-cyan-500 text-cyan-400' 
                          : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {error && (
              <div className="bg-red-900/20 text-red-400 text-xs p-3 border border-red-800/50 rounded font-mono">
                FEHLER: {error}
              </div>
            )}

            {preview && mode === 'image' && (
              <div className="border border-slate-700 bg-black p-1 rounded">
                 <img src={preview} alt="Generated" className="w-full h-auto block rounded-sm" />
              </div>
            )}

            {advice && mode === 'strategy' && (
              <div className="bg-purple-900/10 border border-purple-700/30 p-4 rounded text-purple-200 font-mono text-sm leading-relaxed whitespace-pre-wrap shadow-inner">
                <div className="flex items-center gap-2 mb-2 text-purple-400 text-xs uppercase tracking-wider font-bold border-b border-purple-800/50 pb-1">
                  <BrainCircuit size={14} /> Analyse Ergebnis (Thought Process Active)
                </div>
                {advice}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-700 bg-slate-800/50 shrink-0">
           <Button 
             variant={mode === 'image' ? 'primary' : 'secondary'}
             onClick={handleGenerate} 
             disabled={loading || !prompt}
             className="w-full py-3"
           >
             {loading ? <span className="flex items-center gap-2"><Loader2 className="animate-spin" size={16} /> Verarbeite Anfrage...</span> : (mode === 'image' ? 'Asset Generieren' : 'KI Konsultieren')}
           </Button>
        </div>
      </div>
    </div>
  );
};