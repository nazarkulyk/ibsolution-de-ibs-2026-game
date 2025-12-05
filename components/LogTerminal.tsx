import React, { useEffect, useRef } from 'react';
import { GameEventLog } from '../types';
import { Terminal, AlertTriangle, CheckCircle, Info, Hash } from 'lucide-react';

interface LogTerminalProps {
  logs: GameEventLog[];
}

export const LogTerminal: React.FC<LogTerminalProps> = ({ logs }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <div className="relative flex flex-col h-full bg-slate-900/90 border border-slate-700 overflow-hidden rounded-sm shadow-inner shadow-black/50 group hover:border-slate-600 transition-colors">
      <div className="p-3 border-b border-slate-800 bg-slate-950 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2 text-slate-400">
          <Terminal size={16} />
          <h3 className="font-mono text-sm font-bold uppercase tracking-wider">System-Log</h3>
        </div>
        <div className="flex gap-1.5">
           <div className="w-1.5 h-1.5 rounded-full bg-slate-700 animate-pulse"></div>
           <div className="w-1.5 h-1.5 rounded-full bg-slate-700 animation-delay-75 animate-pulse"></div>
           <div className="w-1.5 h-1.5 rounded-full bg-slate-700 animation-delay-150 animate-pulse"></div>
        </div>
      </div>

      <div 
        ref={scrollRef}
        className="flex-1 p-3 overflow-y-auto font-mono text-[11px] space-y-2 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent"
      >
        {logs.length === 0 && <div className="text-slate-600 text-center mt-10 italic">Keine Einträge vorhanden.</div>}
        {logs.map((log) => (
          <div key={log.id} className="flex gap-2 items-start border-l-2 border-slate-800 pl-2 hover:bg-white/5 p-1 rounded-r transition-colors">
            <span className="text-slate-600 whitespace-nowrap min-w-[40px] flex items-center gap-1">
                <Hash size={10} /> {log.day}
            </span>
            <div className="mt-0.5 shrink-0">
               {log.type === 'good' && <CheckCircle size={12} className="text-emerald-500" />}
               {log.type === 'bad' && <AlertTriangle size={12} className="text-amber-500" />}
               {log.type === 'critical' && <AlertTriangle size={12} className="text-red-500 animate-pulse" />}
               {log.type === 'info' && <Info size={12} className="text-blue-500" />}
            </div>
            <span className={`
              leading-snug break-words
              ${log.type === 'good' ? 'text-emerald-300' : ''}
              ${log.type === 'bad' ? 'text-amber-300' : ''}
              ${log.type === 'critical' ? 'text-red-400 font-bold uppercase' : ''}
              ${log.type === 'info' ? 'text-slate-300' : ''}
            `}>
              {log.message}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};