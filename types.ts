export enum ResourceType {
  STAFF = 'Mitarbeiter',
  PROJECTS = 'Projekte',
  MONEY = 'Euro'
}

export enum StaffType {
  GENERAL = 'Mitarbeiter',
  SALES = 'Sales',
  PM = 'Project Manager',
  LEAD = 'Bereichsleiter',
  CEO = 'CEO'
}

export enum FacilityType {
  FAKTURA = 'projekt_faktura',
  SALES = 'sales_pipeline',
  RECRUITING = 'recruiting_party',
  BIOREACTOR = 'bioreactor_kuendigung',
  REST = 'abwesend_erholungskammer'
}

export interface Staff {
  id: string;
  type: StaffType;
  name: string;
  assignedTo: FacilityType;
  starvation: number; // 0-100, 100 is full, 0 is dead/resign
}

export interface GameState {
  day: number;
  money: number;
  projects: number;
  staff: Staff[];
  events: GameEventLog[];
  isPaused: boolean;
  gameOver: boolean;
  gameSpeed: number; // ms per tick
  hasStarted: boolean;
}

export interface GameEventLog {
  id: string;
  day: number;
  message: string;
  type: 'info' | 'good' | 'bad' | 'critical';
  timestamp: number;
}

export type ImageSize = '1K' | '2K' | '4K';

export interface DragItem {
  id: string;
  type: 'STAFF';
}