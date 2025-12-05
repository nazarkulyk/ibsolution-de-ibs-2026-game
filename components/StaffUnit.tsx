import React from 'react';
import { Staff, StaffType } from '../types';

interface StaffUnitProps {
  staff: Staff;
  onDragStart: (e: React.DragEvent, id: string) => void;
}

export const StaffUnit: React.FC<StaffUnitProps> = ({ staff, onDragStart }) => {
  const getIcon = (type: StaffType) => {
    switch (type) {
      case StaffType.SALES: return '💼';
      case StaffType.PM: return '📋';
      case StaffType.LEAD: return '👔';
      case StaffType.CEO: return '👑';
      default: return '😐';
    }
  };

  const getHealthColor = (health: number) => {
    if (health > 70) return 'bg-green-500';
    if (health > 30) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, staff.id)}
      className="w-12 h-16 bg-gray-800 pixel-border flex flex-col items-center justify-between p-1 cursor-grab active:cursor-grabbing hover:bg-gray-700 transition-colors m-1"
      title={`${staff.name} (${staff.type})\nMorale: ${staff.starvation}%`}
    >
      <div className="text-xl leading-none mt-1 select-none pointer-events-none">
        {getIcon(staff.type)}
      </div>
      <div className="w-full h-1 bg-gray-900 mt-1 pointer-events-none">
        <div 
          className={`h-full ${getHealthColor(staff.starvation)}`} 
          style={{ width: `${staff.starvation}%` }}
        />
      </div>
      <div className="text-[8px] uppercase truncate w-full text-center text-gray-400 pointer-events-none">
        {staff.name}
      </div>
    </div>
  );
};