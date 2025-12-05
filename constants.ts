import { FacilityType, StaffType } from "./types";

export const INITIAL_MONEY = 500;
export const INITIAL_PROJECTS = 5;
export const INITIAL_STAFF_COUNT = 5;

export const TICK_RATE_MS = 12000; // 12 seconds per day (Slower game cycle)

export const SALARY_PER_STAFF = 10;
export const PROJECT_CONSUMPTION_PER_STAFF = 0.2; // Projects consumed per staff per day (overhead)
export const STARVATION_RATE = 5; // Hunger per day
export const REST_RECOVERY_RATE = 20; // Hunger recovered per day in rest

export const FACILITY_CONFIG = {
  [FacilityType.FAKTURA]: {
    name: "Projekt Faktura",
    description: "Wandelt Projekte in Budget um",
    output: "Euro",
    color: "bg-amber-900/40",
    borderColor: "border-amber-700",
    textColor: "text-amber-200"
  },
  [FacilityType.SALES]: {
    name: "Sales - Pipeline",
    description: "Generiert neue Projekte",
    output: "Projekte",
    color: "bg-blue-900/40",
    borderColor: "border-blue-700",
    textColor: "text-blue-200"
  },
  [FacilityType.RECRUITING]: {
    name: "Recruiting - Party",
    description: "Paare rekrutieren Mitarbeiter",
    output: "Mitarbeiter",
    color: "bg-purple-900/40",
    borderColor: "border-purple-700",
    textColor: "text-purple-200"
  },
  [FacilityType.BIOREACTOR]: {
    name: "Bioreaktor - Kündigung",
    description: "Personalabbau zur Effizienz",
    output: "Biomasse",
    color: "bg-red-900/40",
    borderColor: "border-red-700",
    textColor: "text-red-200"
  },
  [FacilityType.REST]: {
    name: "Erholungskammer",
    description: "Pause & Moral-Wiederherstellung",
    output: "Erholung",
    color: "bg-emerald-900/40",
    borderColor: "border-emerald-700",
    textColor: "text-emerald-200"
  }
};

export const STAFF_STATS = {
  [StaffType.GENERAL]: { production: 1, salary: 10 },
  [StaffType.SALES]: { production: 2, salary: 15 }, 
  [StaffType.PM]: { production: 1.5, salary: 20 },
  [StaffType.LEAD]: { production: 1.2, salary: 30 },
  [StaffType.CEO]: { production: 5, salary: 100 }
};

export const NAMES = [
  "Müller", "Schmidt", "Schneider", "Fischer", "Weber", "Meyer", "Wagner", "Becker", "Schulz", "Hoffmann",
  "Hans", "Jürgen", "Klaus", "Stefan", "Uwe", "Thomas", "Michael", "Peter", "Frank", "Andreas",
  "Lisa", "Sarah", "Anna", "Julia", "Laura", "Sandra", "Christina"
];