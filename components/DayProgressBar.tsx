import React, { useEffect, useState, useRef } from 'react';

interface DayProgressBarProps {
  duration: number;
  startTime: number;
  isActive: boolean;
}

export const DayProgressBar: React.FC<DayProgressBarProps> = ({ duration, startTime, isActive }) => {
  const [progress, setProgress] = useState(0);
  const requestRef = useRef<number>(null);

  const animate = () => {
    if (!isActive) {
      setProgress(0);
      return;
    }

    const now = Date.now();
    const elapsed = now - startTime;
    const p = Math.min(100, (elapsed / duration) * 100);
    
    setProgress(p);

    if (p < 100) {
      requestRef.current = requestAnimationFrame(animate);
    }
  };

  useEffect(() => {
    if (isActive) {
      requestRef.current = requestAnimationFrame(animate);
    } else {
      setProgress(0);
    }

    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [isActive, startTime, duration]);

  return (
    <div className="w-full h-2 bg-slate-900 border-t border-b border-cyan-900/30 relative overflow-hidden group">
      {/* Background Grid Pattern */}
      <div 
        className="absolute inset-0 opacity-20" 
        style={{ 
          backgroundImage: 'linear-gradient(90deg, transparent 50%, rgba(6,182,212,0.1) 50%)',
          backgroundSize: '10px 100%' 
        }} 
      />
      
      {/* Progress Fill */}
      <div 
        className="h-full bg-cyan-600/60 shadow-[0_0_15px_rgba(6,182,212,0.6)] relative transition-all duration-75 ease-linear"
        style={{ width: `${progress}%` }}
      >
        <div className="absolute right-0 top-0 bottom-0 w-1 bg-cyan-400 shadow-[0_0_10px_rgba(6,182,212,0.8)]"></div>
      </div>

      {/* Text overlay */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <span className="text-[10px] font-mono font-bold uppercase tracking-[0.3em] text-cyan-200/50 drop-shadow-md">
           {isActive ? 'Tageszyklus läuft...' : 'ZEIT GESTOPPT'}
        </span>
      </div>
    </div>
  );
};