import React, { useState, useEffect, useCallback } from 'react';
import { 
  GameState, 
  Staff, 
  FacilityType, 
  StaffType 
} from './types';
import { 
  INITIAL_MONEY, 
  INITIAL_PROJECTS, 
  INITIAL_STAFF_COUNT, 
  TICK_RATE_MS,
  NAMES,
  STAFF_STATS,
  STARVATION_RATE,
  REST_RECOVERY_RATE,
  PROJECT_CONSUMPTION_PER_STAFF,
  SALARY_PER_STAFF
} from './constants';
import { Facility } from './components/Facility';
import { Button } from './components/Button';
import { CorporateAI } from './components/CorporateAI';
import { LogTerminal } from './components/LogTerminal';
import { DayProgressBar } from './components/DayProgressBar';
import { Euro, Users, Play, Pause, Bot, Calendar, Skull, Activity, Briefcase } from 'lucide-react';

const randomInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1) + min);

const getInitialState = (): GameState => ({
  day: 0,
  money: INITIAL_MONEY,
  projects: INITIAL_PROJECTS,
  staff: Array.from({ length: INITIAL_STAFF_COUNT }).map((_, i) => ({
    id: `initial-${i}-${Date.now()}`,
    type: StaffType.GENERAL,
    name: NAMES[randomInt(0, NAMES.length - 1)],
    assignedTo: FacilityType.REST,
    starvation: 100
  })),
  events: [{ id: 'init', day: 0, message: "System initialisiert. Warte auf CEO Eingabe.", type: 'info', timestamp: Date.now() }],
  isPaused: true,
  gameOver: false,
  hasStarted: false,
  gameSpeed: TICK_RATE_MS
});

const App: React.FC = () => {
  // --- Game State ---
  const [gameState, setGameState] = useState<GameState>(getInitialState());
  const [isAIStudioOpen, setIsAIStudioOpen] = useState(false);
  const [generatedImages, setGeneratedImages] = useState<string[]>([]);
  const [lastTickTime, setLastTickTime] = useState<number>(Date.now());

  // --- Game Logic: The Tick ---
  const handleTick = useCallback(() => {
    setGameState(prev => {
      // Safety check inside the tick
      if (prev.isPaused || prev.gameOver) return prev;

      let newMoney = prev.money;
      let newProjects = prev.projects;
      let newStaff = [...prev.staff];
      const newEvents = [...prev.events];
      let newGameOver = false;
      const currentDay = prev.day + 1;

      // 1. Calculate Staff Consumption & Salary
      const totalSalary = newStaff.length * SALARY_PER_STAFF;
      const totalProjectConsumption = Math.floor(newStaff.length * PROJECT_CONSUMPTION_PER_STAFF);

      newMoney -= totalSalary;
      newProjects -= totalProjectConsumption;

      // 2. Process Facilities
      
      // -- FAKTURA (Projects -> Money) --
      const fakturaStaff = newStaff.filter(s => s.assignedTo === FacilityType.FAKTURA);
      if (fakturaStaff.length > 0) {
        let production = 0;
        fakturaStaff.forEach(s => {
          production += STAFF_STATS[s.type].production * 10; 
        });
        
        const projectsNeeded = Math.ceil(production / 10);
        
        if (newProjects >= projectsNeeded) {
           newMoney += production;
           newProjects -= projectsNeeded;
        } else {
           const possibleProduction = newProjects * 10;
           newMoney += possibleProduction;
           newProjects = 0;
           newEvents.push({ id: `warn-proj-${currentDay}`, day: currentDay, message: "FAKTURA GESTOPPT: Projektmangel.", type: 'bad', timestamp: Date.now() });
        }
      }

      // -- SALES (Staff -> Projects) --
      const salesStaff = newStaff.filter(s => s.assignedTo === FacilityType.SALES);
      if (salesStaff.length > 0) {
        let createdProjects = 0;
        salesStaff.forEach(s => {
           const chance = s.type === StaffType.SALES ? 0.8 : 0.3; 
           if (Math.random() < chance) createdProjects++;
        });
        newProjects += createdProjects;
      }

      // -- RECRUITING (Pairs -> New Staff) --
      const recruitingStaff = newStaff.filter(s => s.assignedTo === FacilityType.RECRUITING);
      if (recruitingStaff.length > 0) {
        if (recruitingStaff.length % 2 !== 0) {
             newEvents.push({ id: `warn-rec-${currentDay}`, day: currentDay, message: "RECRUITING: Brauche Paare.", type: 'info', timestamp: Date.now() });
        } else {
            const pairs = Math.floor(recruitingStaff.length / 2);
            let hiredCount = 0;
            for(let i=0; i<pairs; i++) {
                if(Math.random() > 0.5) hiredCount++;
            }
            
            for(let i=0; i<hiredCount; i++) {
               const newHire: Staff = {
                   id: `hire-${currentDay}-${i}-${Math.random()}`,
                   type: Math.random() > 0.8 ? StaffType.SALES : StaffType.GENERAL,
                   name: NAMES[randomInt(0, NAMES.length - 1)],
                   assignedTo: FacilityType.REST, // New hires go to Rest/Lobby
                   starvation: 100
               };
               newStaff.push(newHire);
               newEvents.push({ id: `hire-${currentDay}-${i}`, day: currentDay, message: `Neue Ressource: ${newHire.name}`, type: 'good', timestamp: Date.now() });
            }
        }
      }

      // -- BIOREACTOR --
      const bioStaff = newStaff.filter(s => s.assignedTo === FacilityType.BIOREACTOR);
      if (bioStaff.length > 0) {
          bioStaff.forEach(s => {
             newEvents.push({ id: `term-${s.id}`, day: currentDay, message: `Verarbeitet: ${s.name}`, type: 'critical', timestamp: Date.now() });
             newMoney += 25; // Efficiency bonus
          });
          newStaff = newStaff.filter(s => s.assignedTo !== FacilityType.BIOREACTOR);
      }

      // 3. Staff Health
      newStaff = newStaff.map(s => {
          if (s.assignedTo === FacilityType.REST) {
              return { ...s, starvation: Math.min(100, s.starvation + REST_RECOVERY_RATE) };
          } else {
              let decay = STARVATION_RATE;
              if (newMoney < 0) decay *= 2; // Stress from no pay
              if (newProjects <= 0) decay *= 1.5; // Stress from boredom/panic
              
              return { ...s, starvation: Math.max(0, s.starvation - decay) };
          }
      });

      // Remove Resigned
      const initialCount = newStaff.length;
      newStaff = newStaff.filter(s => s.starvation > 0);
      const resignedCount = initialCount - newStaff.length;
      
      if (resignedCount > 0) {
         newEvents.push({ id: `resign-${currentDay}`, day: currentDay, message: `${resignedCount} Einheiten wegen Burnout verloren.`, type: 'critical', timestamp: Date.now() });
      }

      // 4. Win/Loss Check
      if (newMoney < -500) { 
          newGameOver = true;
          newEvents.push({ id: `gameover-money`, day: currentDay, message: "INSOLVENZ ERKANNT. Liquidiere...", type: 'critical', timestamp: Date.now() });
      }
      if (newStaff.length === 0) {
          newGameOver = true;
          newEvents.push({ id: `gameover-staff`, day: currentDay, message: "PERSONALBESTAND ERSCHÖPFT. Operation fehlgeschlagen.", type: 'critical', timestamp: Date.now() });
      }

      // 5. Random Events
      if (Math.random() < 0.15 && !newGameOver) {
         const eventRoll = Math.random();
         if (eventRoll < 0.3) {
             newMoney += 150;
             newEvents.push({ id: `evt-${currentDay}`, day: currentDay, message: "Staatliche Subvention. +150 Euro", type: 'good', timestamp: Date.now() });
         } else if (eventRoll < 0.6) {
             newProjects = Math.max(0, newProjects - 8);
             newEvents.push({ id: `evt-${currentDay}`, day: currentDay, message: "Markteinbruch. -8 Projekte", type: 'bad', timestamp: Date.now() });
         } else {
             newEvents.push({ id: `evt-${currentDay}`, day: currentDay, message: "Pflicht-Spaßtag. Moral unverändert.", type: 'info', timestamp: Date.now() });
         }
      }

      setLastTickTime(Date.now()); // Reset tick timer for progress bar

      return {
        ...prev,
        day: currentDay,
        money: newMoney,
        projects: newProjects,
        staff: newStaff,
        events: newEvents.slice(-100), // Keep logs manageable
        gameOver: newGameOver,
        isPaused: newGameOver ? true : prev.isPaused
      };
    });
  }, []);

  // Timer Effect
  useEffect(() => {
    let timer: ReturnType<typeof setInterval>;
    if (gameState.hasStarted && !gameState.isPaused && !gameState.gameOver) {
      setLastTickTime(Date.now()); // Sync progress bar on start/resume
      timer = setInterval(handleTick, gameState.gameSpeed);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [handleTick, gameState.gameSpeed, gameState.isPaused, gameState.gameOver, gameState.hasStarted]);

  // --- Interaction Handlers ---

  const handleDragStart = (e: React.DragEvent, id: string) => {
    e.dataTransfer.setData("staffId", id);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault(); 
  };

  const handleDrop = (e: React.DragEvent, facility: FacilityType) => {
    e.preventDefault();
    const staffId = e.dataTransfer.getData("staffId");
    if (!staffId || gameState.gameOver) return;

    setGameState(prev => ({
        ...prev,
        staff: prev.staff.map(s => s.id === staffId ? { ...s, assignedTo: facility } : s)
    }));
  };

  const togglePause = () => {
      setGameState(prev => {
        if (!prev.hasStarted) {
            return { ...prev, hasStarted: true, isPaused: false };
        }
        return { ...prev, isPaused: !prev.isPaused };
      });
  };

  const restartGame = () => {
    const initialState = getInitialState();
    setGameState({
        ...initialState,
        hasStarted: true,
        isPaused: false
    });
    setLastTickTime(Date.now());
    setGeneratedImages([]);
  };

  // Helper for status colors
  const getStatusColor = (val: number, type: 'money' | 'projects' | 'staff') => {
      if (type === 'money') return val < 0 ? 'text-red-500 shadow-red-500/20' : 'text-emerald-400 shadow-emerald-400/20';
      if (type === 'projects') return val <= 0 ? 'text-amber-500 shadow-amber-500/20' : 'text-blue-400 shadow-blue-400/20';
      return val === 0 ? 'text-red-500 shadow-red-500/20' : 'text-purple-400 shadow-purple-400/20';
  };

  return (
    <div className="h-screen bg-slate-950 text-slate-200 flex flex-col font-sans relative overflow-hidden select-none">
        {/* CRT Overlay Effect */}
        <div className="absolute inset-0 pointer-events-none z-50 crt-overlay mix-blend-overlay opacity-20"></div>

        {/* Header HUD */}
        <div className="flex flex-col z-10 shadow-lg relative shrink-0">
            <header className="bg-slate-950/90 border-b border-cyan-900/30 p-4 flex justify-between items-center h-20">
                {/* Logo */}
                <div className="flex items-center gap-4">
                    <div className="relative group">
                        <div className="w-10 h-10 bg-cyan-900/20 border border-cyan-500/50 flex items-center justify-center rounded-sm shadow-[0_0_15px_rgba(6,182,212,0.3)] group-hover:shadow-[0_0_25px_rgba(6,182,212,0.5)] transition-all">
                            <Activity className="text-cyan-400" size={24} />
                        </div>
                        <div className="absolute -bottom-1 -right-1 w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-slate-100 tracking-widest font-mono uppercase leading-none">IBsolution<span className="text-cyan-400">2026</span></h1>
                        <span className="text-[10px] text-cyan-700 font-mono tracking-[0.3em] uppercase">Corporate ResourceOS v9.2</span>
                    </div>
                </div>

                {/* Central Stats Panel */}
                <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center gap-2">
                    <div className="bg-slate-900/80 border border-slate-700/50 px-6 py-2 rounded-sm flex items-center gap-8 shadow-inner shadow-black/50 backdrop-blur-md">
                        {/* Budget */}
                        <div className="flex flex-col items-center">
                            <span className="text-[9px] text-slate-500 uppercase tracking-widest mb-0.5 font-bold">Budget</span>
                            <div className={`flex items-center gap-2 font-mono text-xl font-bold drop-shadow-md ${getStatusColor(gameState.money, 'money')}`}>
                                <Euro size={18} />
                                <span>{Math.floor(gameState.money)}</span>
                            </div>
                        </div>
                        <div className="w-px h-8 bg-slate-800"></div>
                        
                        {/* Projects */}
                        <div className="flex flex-col items-center">
                            <span className="text-[9px] text-slate-500 uppercase tracking-widest mb-0.5 font-bold">Projekte</span>
                            <div className={`flex items-center gap-2 font-mono text-xl font-bold drop-shadow-md ${getStatusColor(gameState.projects, 'projects')}`}>
                                <Briefcase size={18} />
                                <span>{Math.floor(gameState.projects)}</span>
                            </div>
                        </div>
                        <div className="w-px h-8 bg-slate-800"></div>
                        
                        {/* Staff */}
                        <div className="flex flex-col items-center">
                            <span className="text-[9px] text-slate-500 uppercase tracking-widest mb-0.5 font-bold">Staff</span>
                            <div className={`flex items-center gap-2 font-mono text-xl font-bold drop-shadow-md ${getStatusColor(gameState.staff.length, 'staff')}`}>
                                <Users size={18} />
                                <span>{gameState.staff.length}</span>
                            </div>
                        </div>
                    </div>
                </div>
                
                {/* Controls */}
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-3 font-mono text-cyan-500 bg-cyan-950/20 px-4 py-2 rounded-sm border border-cyan-900/50">
                        <Calendar size={16} />
                        <span className="font-bold tracking-wider">TAG {gameState.day}</span>
                    </div>
                    
                    <Button onClick={() => setIsAIStudioOpen(true)} variant="secondary" className="px-4 border-purple-500/50 hover:border-purple-400">
                        <Bot size={16} /> <span className="hidden xl:inline">AI Berater</span>
                    </Button>
                    
                    <Button onClick={togglePause} variant={gameState.isPaused ? "success" : "neutral"} className={`w-36 border-slate-600 ${gameState.isPaused && gameState.hasStarted ? 'animate-pulse' : ''}`}>
                        {gameState.isPaused ? <><Play size={16} /> {gameState.hasStarted ? "FORTSETZEN" : "STARTEN"}</> : <><Pause size={16} /> PAUSE</>}
                    </Button>
                </div>
            </header>
            
            {/* Visual Day Progress Bar */}
            <DayProgressBar 
                duration={gameState.gameSpeed} 
                startTime={lastTickTime} 
                isActive={!gameState.isPaused && gameState.hasStarted && !gameState.gameOver} 
            />
        </div>

        {/* Main Grid Layout - Fixed Grid Structure */}
        <main className="flex-1 p-4 grid grid-cols-3 grid-rows-2 gap-4 relative z-0 min-h-0 w-full">
            {/* Row 1 */}
            <div className="h-full min-h-0 overflow-hidden">
                <Facility 
                    type={FacilityType.FAKTURA} 
                    staff={gameState.staff.filter(s => s.assignedTo === FacilityType.FAKTURA)} 
                    onDragOver={handleDragOver}
                    onDrop={handleDrop}
                    onDragStartStaff={handleDragStart}
                />
            </div>
            <div className="h-full min-h-0 overflow-hidden">
                <Facility 
                    type={FacilityType.SALES} 
                    staff={gameState.staff.filter(s => s.assignedTo === FacilityType.SALES)} 
                    onDragOver={handleDragOver}
                    onDrop={handleDrop}
                    onDragStartStaff={handleDragStart}
                />
            </div>
            {/* Merged REST & LOBBY */}
            <div className="h-full min-h-0 overflow-hidden">
                <Facility 
                    type={FacilityType.REST} 
                    staff={gameState.staff.filter(s => s.assignedTo === FacilityType.REST)} 
                    onDragOver={handleDragOver}
                    onDrop={handleDrop}
                    onDragStartStaff={handleDragStart}
                />
            </div>

            {/* Row 2 */}
            <div className="h-full min-h-0 overflow-hidden">
                <Facility 
                    type={FacilityType.RECRUITING} 
                    staff={gameState.staff.filter(s => s.assignedTo === FacilityType.RECRUITING)} 
                    onDragOver={handleDragOver}
                    onDrop={handleDrop}
                    onDragStartStaff={handleDragStart}
                />
            </div>
            <div className="h-full min-h-0 overflow-hidden">
                 <Facility 
                    type={FacilityType.BIOREACTOR} 
                    staff={gameState.staff.filter(s => s.assignedTo === FacilityType.BIOREACTOR)} 
                    onDragOver={handleDragOver}
                    onDrop={handleDrop}
                    onDragStartStaff={handleDragStart}
                />
            </div>
            
            {/* Slot 6: Logs/Audit */}
            <div className="h-full min-h-0 overflow-hidden">
                <LogTerminal logs={gameState.events} />
            </div>
        </main>

        {/* Start / Game Over Overlays */}
        {(!gameState.hasStarted || gameState.gameOver) && (
            <div className="absolute inset-0 bg-slate-950/95 backdrop-blur-sm flex flex-col items-center justify-center z-40">
                <div className="max-w-2xl w-full text-center space-y-8 p-12 border border-slate-800 bg-slate-900/50 rounded-lg shadow-[0_0_100px_rgba(0,0,0,0.8)] relative overflow-hidden">
                    {/* Decorative lines */}
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyan-500 to-transparent opacity-50"></div>
                    <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyan-500 to-transparent opacity-50"></div>

                    {gameState.gameOver ? (
                        <>
                            <div className="relative inline-block">
                                <Skull size={80} className="text-red-600 animate-pulse relative z-10" />
                                <div className="absolute inset-0 bg-red-500 blur-2xl opacity-20 animate-pulse"></div>
                            </div>
                            <div>
                                <h2 className="text-5xl font-bold text-red-600 font-mono mb-4 tracking-tighter uppercase glitch-text">SYSTEMFEHLER</h2>
                                <p className="text-slate-400 font-mono text-lg tracking-wide border-t border-b border-red-900/30 py-4">Insolvenz / Personalmangel an Tag {gameState.day}.</p>
                            </div>
                            <Button variant="danger" onClick={restartGame} className="w-full py-6 text-xl tracking-[0.2em] shadow-[0_0_20px_rgba(220,38,38,0.4)]">NEUSTART INITIALISIEREN</Button>
                        </>
                    ) : (
                        <>
                            <div className="w-24 h-24 bg-cyan-950/30 border border-cyan-500/30 mx-auto rounded flex items-center justify-center shadow-[0_0_50px_rgba(8,145,178,0.2)] relative">
                                <Activity className="text-cyan-400 w-12 h-12" />
                                <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-cyan-400"></div>
                                <div className="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-cyan-400"></div>
                            </div>
                            <div className="space-y-2">
                                <h2 className="text-4xl font-bold text-white font-mono tracking-[0.2em] uppercase">IBsolution 2026</h2>
                                <p className="text-cyan-500/80 font-mono text-sm uppercase tracking-widest">Resource Management Simulation</p>
                            </div>
                            <div className="text-left bg-black/40 p-6 rounded border border-slate-800 font-mono text-slate-400 space-y-3 text-sm shadow-inner">
                                <p className="flex items-center gap-2"><span className="text-cyan-500">>></span> ZIEL: Unendliches Unternehmenswachstum.</p>
                                <p className="flex items-center gap-2"><span className="text-cyan-500">>></span> WARNUNG: Mitarbeiter sind Ressourcen. Profit ist obligatorisch.</p>
                                <p className="flex items-center gap-2"><span className="text-cyan-500">>></span> HINWEIS: Vermeiden Sie Insolvenz um jeden Preis.</p>
                            </div>
                            <Button variant="primary" onClick={togglePause} className="w-full py-6 text-xl tracking-[0.2em] uppercase animate-pulse shadow-[0_0_30px_rgba(6,182,212,0.3)]">Simulation Starten</Button>
                        </>
                    )}
                </div>
            </div>
        )}

        {/* Modals */}
        <CorporateAI 
            isOpen={isAIStudioOpen} 
            onClose={() => setIsAIStudioOpen(false)}
            onImageSuccess={(url) => setGeneratedImages(prev => [url, ...prev])}
            gameState={gameState}
        />

        {/* Floating Generated Assets Display */}
        {generatedImages.length > 0 && (
             <div className="absolute bottom-4 right-4 z-20 flex gap-2 pointer-events-none">
                {generatedImages.slice(0, 3).map((img, i) => (
                    <div key={i} className="w-20 h-20 border border-cyan-500/50 bg-black/90 rounded-sm overflow-hidden shadow-lg shadow-cyan-900/20">
                        <img src={img} alt="Asset" className="w-full h-full object-cover opacity-80" />
                    </div>
                ))}
             </div>
        )}
    </div>
  );
};

export default App;