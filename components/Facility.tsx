import React from 'react';
import { FacilityType, Staff } from '../types';
import { FACILITY_CONFIG } from '../constants';
import { StaffUnit } from './StaffUnit';
import { Users } from 'lucide-react';

interface FacilityProps {
  type: FacilityType;
  staff: Staff[];
  onDrop: (e: React.DragEvent, facility: FacilityType) => void;
  onDragOver: (e: React.DragEvent) => void;
  onDragStartStaff: (e: React.DragEvent, id: string) => void;
}

export const Facility: React.FC<FacilityProps> = ({ type, staff, onDrop, onDragOver, onDragStartStaff }) => {
  const config = FACILITY_CONFIG[type];
  
  return (
    <div 
      className={`relative flex flex-col w-full h-full ${config.color} border ${config.borderColor} rounded-sm overflow-hidden transition-all hover:shadow-[0_0_20px_rgba(0,0,0,0.4)] group`}
      onDrop={(e) => onDrop(e, type)}
      onDragOver={onDragOver}
    >
      <div className={`p-3 border-b ${config.borderColor} bg-slate-950/40 backdrop-blur-sm flex justify-between items-start shrink-0`}>
        <div>
           <h3 className={`font-mono font-bold uppercase text-sm ${config.textColor} tracking-wider`}>{config.name}</h3>
           <p className={`text-[10px] ${config.textColor} opacity-70 font-mono mt-0.5 uppercase tracking-wide`}>{config.description}</p>
        </div>
        <div className={`text-xs font-mono px-2 py-0.5 rounded-sm bg-black/40 ${config.textColor} flex items-center gap-1 border border-white/5 shadow-inner`}>
          <Users size={10} /> {staff.length}
        </div>
      </div>
      
      {/* Content area with fixed constraints */}
      <div className="flex-1 p-2 flex flex-wrap content-start overflow-y-auto bg-black/10 gap-2 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
        {staff.length === 0 && (
            <div className={`w-full h-full flex flex-col items-center justify-center ${config.textColor} opacity-10 pointer-events-none`}>
                <span className="font-mono text-2xl tracking-[0.2em] font-bold">---</span>
                <span className="font-mono text-[10px] uppercase tracking-widest mt-2">Leerlauf</span>
            </div>
        )}
        {staff.map(s => (
          <StaffUnit key={s.id} staff={s} onDragStart={onDragStartStaff} />
        ))}
      </div>
    </div>
  );
};