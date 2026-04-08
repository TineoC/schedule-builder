import React, { useState, useMemo, useEffect } from 'react';
import { 
  Calendar, 
  Users, 
  Settings, 
  Wand2, 
  Star, 
  AlertCircle, 
  CheckCircle2, 
  X, 
  UserCircle,
  LayoutGrid,
  ArrowRightLeft,
  ChevronRight,
  TrendingUp,
  Clock,
  MapPin,
  Search
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { parseSessions } from './utils/csvParser';
import { Session, Slot, DistributionTargets } from './types';
import { ROOM_COLORS, TYPE_COLORS, INITIAL_DISTRIBUTION } from './utils/theme';
import { INITIAL_SLOTS } from './data/slots';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const containerVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { staggerChildren: 0.1 } }
};

const itemVariants = {
  hidden: { opacity: 0, x: -20 },
  visible: { opacity: 1, x: 0 }
};

export default function App() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [scheduleSlots, setScheduleSlots] = useState<Slot[]>(INITIAL_SLOTS);
  const [distributionTargets, setDistributionTargets] = useState<DistributionTargets>(INITIAL_DISTRIBUTION);
  const [loading, setLoading] = useState(true);
  
  // Modals state
  const [activeSpeaker, setActiveSpeaker] = useState<Session | null>(null);
  const [assignmentModalSlot, setAssignmentModalSlot] = useState<Slot | null>(null);
  const [configModalOpen, setConfigModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Fetch data
  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await parseSessions('/schedule.csv');
        setSessions(data);
      } catch (error) {
        console.error('Failed to load sessions:', error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  // Derived state
  const assignedSessionIds = useMemo(() => 
    scheduleSlots.map(s => s.sessionId).filter(Boolean) as string[]
  , [scheduleSlots]);
  
  const unassignedSessions = useMemo(() => {
    return sessions
      .filter(s => !assignedSessionIds.includes(s.id))
      .filter(s => 
        s.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
        s.speaker.toLowerCase().includes(searchQuery.toLowerCase())
      )
      .sort((a, b) => b.score - a.score);
  }, [assignedSessionIds, sessions, searchQuery]);

  const currentDistribution = useMemo(() => {
    const counts: Record<string, number> = {};
    Object.keys(distributionTargets).forEach(type => counts[type] = 0);
    
    scheduleSlots.forEach(slot => {
      if (slot.sessionId) {
        const session = sessions.find(s => s.id === slot.sessionId);
        if (session && counts[session.type] !== undefined) {
          counts[session.type]++;
        }
      }
    });
    return counts;
  }, [scheduleSlots, distributionTargets, sessions]);

  // Actions
  const handleAutoBuild = () => {
    let newSlots = [...scheduleSlots];
    let availableSessions = sessions
      .filter(s => !assignedSessionIds.includes(s.id))
      .sort((a, b) => b.score - a.score);

    newSlots.forEach((slot, index) => {
      if (!slot.sessionId) {
        const bestFitIndex = availableSessions.findIndex(s => slot.allowedTypes.includes(s.type));
        
        if (bestFitIndex !== -1) {
          const sessionToAssign = availableSessions[bestFitIndex];
          const typeTarget = distributionTargets[sessionToAssign.type]?.target || 0;
          const currentCount = newSlots.filter(s => 
            s.sessionId && sessions.find(ms => ms.id === s.sessionId)?.type === sessionToAssign.type
          ).length;
          
          if (currentCount < typeTarget) {
            newSlots[index].sessionId = sessionToAssign.id;
            availableSessions.splice(bestFitIndex, 1);
          }
        }
      }
    });

    setScheduleSlots(newSlots);
  };

  const assignSession = (slotId: string, sessionId: string) => {
    setScheduleSlots(prev => prev.map(s => s.id === slotId ? { ...s, sessionId } : s));
    setAssignmentModalSlot(null);
  };

  const removeSession = (slotId: string) => {
    setScheduleSlots(prev => prev.map(s => s.id === slotId ? { ...s, sessionId: null } : s));
  };

  const updateTarget = (type: string, newTarget: string) => {
    setDistributionTargets(prev => ({
      ...prev,
      [type]: { ...prev[type], target: parseInt(newTarget) || 0 }
    }));
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-600 font-medium animate-pulse">Loading schedule data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 p-4 lg:p-10 font-sans selection:bg-blue-100 selection:text-blue-900">
      
      {/* Header Section */}
      <header className="max-w-7xl mx-auto mb-12">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 p-1 bg-white rounded-3xl shadow-sm border border-slate-200 shadow-slate-200/40">
          <div className="px-6 py-4 flex items-center gap-5">
            <div className="w-14 h-14 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-200 rotate-3 transition-transform hover:rotate-0">
               <Calendar className="text-white" size={28} />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-800">
                KCD New York 2026 <span className="text-blue-600 italic">Schedule Builder</span>
              </h1>
              <div className="flex items-center gap-2 mt-1">
                <span className="flex items-center gap-1 text-xs font-semibold text-slate-400 uppercase tracking-widest bg-slate-100 px-2 py-0.5 rounded-full border border-slate-200">
                  <Clock size={12} /> Live Planner
                </span>
                <span className="flex items-center gap-1 text-xs font-semibold text-emerald-600 uppercase tracking-widest bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
                  <TrendingUp size={12} /> {sessions.length} Proposals
                </span>
              </div>
            </div>
          </div>
          <div className="flex gap-4 p-4 md:pr-8">
            <button 
              onClick={() => setConfigModalOpen(true)}
              className="flex items-center gap-2 px-5 py-2.5 bg-white border border-slate-200 rounded-2xl font-semibold text-slate-600 hover:bg-slate-50 hover:border-slate-300 active:scale-95 transition-all"
            >
              <Settings size={18} /> Targets
            </button>
            <button 
              onClick={handleAutoBuild}
              className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white rounded-2xl font-semibold shadow-lg shadow-blue-200 hover:bg-blue-700 hover:translate-y-[-2px] active:scale-95 transition-all"
            >
              <Wand2 size={18} /> Auto-Fill
            </button>
          </div>
        </div>
      </header>

      {/* Main Layout Grid */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Sidebar: Distribution & Recommendations */}
        <aside className="lg:col-span-3 space-y-8">
          
          {/* Tracker Card */}
          <section className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-200/60 overflow-hidden relative group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50/50 rounded-full -mr-16 -mt-16 transition-transform group-hover:scale-110" />
            <h2 className="text-sm font-bold text-slate-400 uppercase leading-none tracking-widest mb-6 flex items-center gap-2 relative">
              <LayoutGrid size={16} /> Distribution Tracker
            </h2>
            <div className="space-y-5 relative">
              {Object.entries(distributionTargets).map(([type, config]) => {
                const current = currentDistribution[type];
                const target = config.target;
                const isOver = current > target;
                const isMet = current === target;
                const progressPct = Math.min((current / target) * 100, 100) || 0;

                return (
                  <div key={type} className="space-y-2">
                    <div className="flex justify-between items-baseline">
                      <span className="text-sm font-bold text-slate-700">{type}</span>
                      <span className={cn(
                        "text-[10px] font-black px-2 py-0.5 rounded-full border",
                        isOver ? 'bg-rose-50 text-rose-600 border-rose-100' : 
                        isMet ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 
                        'bg-slate-100 text-slate-500 border-slate-200'
                      )}>
                        {current} / {target}
                      </span>
                    </div>
                    <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${progressPct}%` }}
                        className={cn("h-full rounded-full transition-colors", config.color)}
                      ></motion.div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Recommendations Card */}
          <section className="bg-[#1E293B] p-6 rounded-[2rem] shadow-xl text-white overflow-hidden relative">
            <div className="absolute top-4 right-4 text-white/5">
              <Star size={80} fill="currentColor" />
            </div>
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <Star size={16} className="text-amber-400 fill-amber-400"/> Recommendations
              </h2>
            </div>
            <p className="text-xs text-slate-400 mb-6">Top-rated sessions available for placement.</p>
            
            <div className="relative mb-6">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={14} />
              <input 
                type="text" 
                placeholder="Find session..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-800/50 border border-slate-700/50 rounded-xl py-2 pl-9 pr-4 text-xs focus:ring-2 focus:ring-blue-500/50 focus:outline-none transition-all placeholder:text-slate-600"
              />
            </div>

            <motion.div 
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="space-y-3"
            >
              {unassignedSessions.slice(0, 5).map(session => (
                <motion.div 
                  key={session.id}
                  variants={itemVariants}
                  whileHover={{ x: 4, backgroundColor: 'rgba(51, 65, 85, 0.5)' }}
                  className="p-4 bg-slate-800/40 border border-slate-700/50 rounded-2xl cursor-pointer group"
                >
                  <div className="flex justify-between items-start mb-2">
                    <span className={cn(
                      "text-[9px] font-black uppercase px-2 py-0.5 rounded-full border border-white/5",
                      TYPE_COLORS[session.type]?.split(' ')[0] || 'bg-slate-700 text-slate-300'
                    )}>
                      {session.type}
                    </span>
                    <span className="text-[10px] font-bold flex items-center text-amber-400">
                      <Star size={10} className="mr-1 fill-amber-400"/> {session.score.toFixed(1)}
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold text-slate-100 line-clamp-2 leading-snug group-hover:text-blue-400 transition-colors">{session.title}</h3>
                  <div className="flex items-center gap-2 mt-3 opacity-60 group-hover:opacity-100 transition-all">
                    <img src={session.speakerImage} className="w-5 h-5 rounded-full ring-1 ring-white/10" alt="" />
                    <span className="text-[10px] font-medium text-slate-300">{session.speaker}</span>
                  </div>
                </motion.div>
              ))}
              {unassignedSessions.length === 0 && (
                <div className="text-center py-10 opacity-40 italic text-sm">No sessions found matching criteria</div>
              )}
            </motion.div>
          </section>

        </aside>

        {/* Main Content: The Schedule Grid */}
        <main className="lg:col-span-9">
          <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-200/60 min-h-[800px]">
             <div className="flex justify-between items-center mb-10">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-slate-800">Master Grid</h2>
                <div className="flex items-center gap-4 mt-2">
                  <div className="flex items-center gap-1.5 grayscale opacity-50">
                    <div className="w-2 h-2 rounded-full bg-indigo-500"></div><span className="text-xs font-bold text-slate-500">The Forum</span>
                  </div>
                  <div className="flex items-center gap-1.5 grayscale opacity-50">
                    <div className="w-2 h-2 rounded-full bg-blue-500"></div><span className="text-xs font-bold text-slate-500">The East Hub</span>
                  </div>
                   <div className="flex items-center gap-1.5 grayscale opacity-50">
                    <div className="w-2 h-2 rounded-full bg-emerald-500"></div><span className="text-xs font-bold text-slate-500">Mezzanine</span>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Total Capacity</p>
                <p className="text-2xl font-black text-slate-800 tracking-tight">{assignedSessionIds.length} <span className="text-slate-300">/ {scheduleSlots.length}</span></p>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-6">
              {scheduleSlots.map(slot => {
                const session = slot.sessionId ? sessions.find(s => s.id === slot.sessionId) : null;
                
                return (
                  <motion.div 
                    layout
                    key={slot.id} 
                    className={cn(
                      "group p-5 rounded-3xl border transition-all duration-500",
                      ROOM_COLORS[slot.room as keyof typeof ROOM_COLORS] || 'bg-slate-50 border-slate-200',
                      !session && "border-dashed border-slate-300 hover:border-blue-400/50 hover:bg-white/80"
                    )}
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <div className="flex items-center gap-1.5 mb-1.5">
                           <Clock size={12} className="text-slate-400" />
                           <span className="text-[11px] font-black text-slate-500 uppercase tracking-wider">{slot.time}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <MapPin size={12} className="text-slate-400" />
                          <span className="text-xs font-bold text-slate-800">{slot.room}</span>
                        </div>
                      </div>
                      <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                         <ChevronRight size={14} className="text-slate-400" />
                      </div>
                    </div>

                    <AnimatePresence mode="wait">
                      {session ? (
                        <motion.div 
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          className="bg-white border border-slate-200 shadow-sm rounded-2xl p-4 relative group/card"
                        >
                          <div className="flex justify-between items-start mb-3">
                             <div className={cn(
                               "text-[9px] font-black uppercase px-2 py-1 rounded-lg border",
                               TYPE_COLORS[session.type] || 'bg-slate-100 text-slate-500'
                             )}>
                              {session.type}
                            </div>
                            <div className="flex items-center gap-1 px-2 py-1 bg-amber-50 rounded-lg border border-amber-100">
                              <Star size={10} className="text-amber-500 fill-amber-500"/>
                              <span className="text-xs font-bold text-amber-700">{session.score.toFixed(1)}</span>
                            </div>
                          </div>
                          
                          <h3 className="font-bold text-slate-900 text-sm leading-tight mb-4 min-h-[2.5rem] line-clamp-2">{session.title}</h3>
                          
                          <div 
                            className="flex items-center gap-3 p-2 -mx-2 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer"
                            onClick={() => setActiveSpeaker(session)}
                          >
                            <img src={session.speakerImage} alt={session.speaker} className="w-8 h-8 rounded-full ring-2 ring-white shadow-sm" />
                            <div>
                               <p className="text-xs font-bold text-slate-800">{session.speaker}</p>
                               <p className="text-[10px] text-slate-400 font-medium">{session.topic.split(',')[0]}</p>
                            </div>
                          </div>

                          <div className="absolute -top-2 -right-2 opacity-0 group-hover/card:opacity-100 transition-all flex gap-2">
                            <button 
                              onClick={() => setAssignmentModalSlot(slot)}
                              className="w-8 h-8 bg-white border border-slate-200 rounded-xl shadow-lg flex items-center justify-center text-blue-600 hover:bg-blue-50 hover:scale-110 active:scale-95 duration-200"
                              title="Swap"
                            >
                              <ArrowRightLeft size={14} />
                            </button>
                            <button 
                              onClick={() => removeSession(slot.id)}
                              className="w-8 h-8 bg-white border border-slate-200 rounded-xl shadow-lg flex items-center justify-center text-rose-600 hover:bg-rose-50 hover:scale-110 active:scale-95 duration-200"
                              title="Remove"
                            >
                              <X size={14} />
                            </button>
                          </div>
                        </motion.div>
                      ) : (
                        <button 
                          onClick={() => setAssignmentModalSlot(slot)}
                          className="w-full py-10 rounded-2xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center gap-2 group/empty transition-all hover:bg-blue-50/50 hover:border-blue-200"
                        >
                          <div className="w-10 h-10 bg-white rounded-full shadow-sm border border-slate-100 flex items-center justify-center text-slate-300 group-hover/empty:text-blue-500 group-hover/empty:scale-110 transition-all">
                             <Users size={18} />
                          </div>
                          <span className="text-[11px] font-black text-slate-400 uppercase tracking-widest group-hover/empty:text-blue-600">Assign Proposal</span>
                        </button>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </main>
      </div>

      {/* --- PREMIUM MODALS --- */}

      <AnimatePresence>
        {activeSpeaker && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveSpeaker(null)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-md"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white rounded-[2.5rem] w-full max-w-lg shadow-2xl relative overflow-hidden"
              onClick={e => e.stopPropagation()}
            >
              <div className="h-32 bg-gradient-to-br from-blue-600 to-indigo-700 relative overflow-hidden">
                 <div className="absolute top-0 right-0 p-8 opacity-20"><Calendar size={120} className="text-white"/></div>
                 <button onClick={() => setActiveSpeaker(null)} className="absolute top-6 right-6 text-white/50 hover:text-white transition-colors"><X size={24} /></button>
              </div>
              <div className="px-8 pb-10 relative">
                <div className="flex justify-between items-end -mt-14 mb-6">
                  <img src={activeSpeaker.speakerImage} alt={activeSpeaker.speaker} className="w-28 h-28 rounded-3xl border-[6px] border-white shadow-xl object-cover" />
                  <div className="flex gap-2 mb-2">
                    <span className="text-[10px] font-black uppercase text-slate-400 border border-slate-200 px-3 py-1.5 rounded-xl">Rating: {activeSpeaker.score.toFixed(1)}</span>
                    <span className="text-[10px] font-black uppercase text-blue-600 bg-blue-50 border border-blue-100 px-3 py-1.5 rounded-xl">{activeSpeaker.type}</span>
                  </div>
                </div>
                
                <h2 className="text-3xl font-black text-slate-900 tracking-tight mb-1">{activeSpeaker.speaker}</h2>
                <p className="text-sm font-semibold text-blue-600 uppercase tracking-widest mb-6">Speaker Profile</p>
                
                <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100 mb-6">
                  <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Session Abstract</h3>
                  <p className="text-slate-600 text-sm leading-relaxed line-clamp-6">
                    {activeSpeaker.description}
                  </p>
                </div>
                
                <div className="flex items-center justify-between">
                   <div className="flex gap-2">
                     {activeWorkshops.map(t => (
                       <span key={t} className="text-[10px] font-bold text-slate-500 bg-white border border-slate-200 px-2.5 py-1 rounded-lg italic">#{t}</span>
                     ))}
                   </div>
                   <button className="flex items-center gap-2 text-xs font-black text-blue-600 hover:gap-3 transition-all uppercase tracking-widest">Read More <ChevronRight size={14}/></button>
                </div>
              </div>
            </motion.div>
          </div>
        )}

        {assignmentModalSlot && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setAssignmentModalSlot(null)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-md"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white rounded-[2.5rem] w-full max-w-3xl shadow-2xl relative overflow-hidden flex flex-col max-h-[85vh]"
              onClick={e => e.stopPropagation()}
            >
              <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <div>
                  <h2 className="text-2xl font-black text-slate-800 tracking-tight">Select Proposal</h2>
                  <div className="flex items-center gap-4 mt-1 opacity-60">
                    <span className="text-[10px] font-black uppercase tracking-widest">{assignmentModalSlot.time}</span>
                    <span className="w-1 h-1 rounded-full bg-slate-400"></span>
                    <span className="text-[10px] font-black uppercase tracking-widest">{assignmentModalSlot.room}</span>
                  </div>
                </div>
                <button onClick={() => setAssignmentModalSlot(null)} className="w-12 h-12 flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-white rounded-full transition-all">
                  <X size={24} />
                </button>
              </div>
              
              <div className="p-8 overflow-y-auto flex-1 space-y-4">
                {unassignedSessions
                  .filter(s => assignmentModalSlot.allowedTypes.includes(s.type))
                  .map(session => (
                  <motion.div 
                    key={session.id}
                    whileHover={{ scale: 1.01 }}
                    onClick={() => assignSession(assignmentModalSlot.id, session.id)}
                    className="flex items-center justify-between p-6 bg-white border border-slate-200 rounded-3xl hover:border-blue-400 hover:shadow-xl hover:shadow-blue-500/10 cursor-pointer transition-all group"
                  >
                    <div className="flex-1 pr-6">
                      <div className="flex items-center gap-3 mb-2">
                        <span className={cn(
                          "text-[9px] font-black uppercase px-2 py-1 rounded-lg border",
                          TYPE_COLORS[session.type] || 'bg-slate-100 text-slate-500'
                        )}>
                          {session.type}
                        </span>
                        <div className="flex items-center gap-1 group-hover:scale-110 transition-transform">
                          <Star size={10} className="text-amber-500 fill-amber-500"/>
                          <span className="text-xs font-black text-slate-600">{session.score.toFixed(1)}</span>
                        </div>
                      </div>
                      <h4 className="font-bold text-slate-800 text-lg leading-tight group-hover:text-blue-600 transition-colors uppercase tracking-tight">{session.title}</h4>
                      <p className="text-xs text-slate-500 mt-2 flex items-center gap-2 font-semibold">
                        <UserCircle size={14}/> By {session.speaker}
                      </p>
                    </div>
                    <div className="w-12 h-12 rounded-full border border-slate-200 flex items-center justify-center text-slate-400 group-hover:bg-blue-600 group-hover:border-blue-600 group-hover:text-white transition-all">
                       <CheckCircle2 size={24} />
                    </div>
                  </motion.div>
                ))}
                
                {unassignedSessions.filter(s => assignmentModalSlot.allowedTypes.includes(s.type)).length === 0 && (
                  <div className="text-center py-20 flex flex-col items-center gap-4 text-slate-400">
                    <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center border border-dashed border-slate-200"><AlertCircle size={32} /></div>
                    <p className="text-sm italic font-medium">No proposals matching {assignmentModalSlot.allowedTypes.join(' or ')} available</p>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}

        {configModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setConfigModalOpen(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-md"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white rounded-[2.5rem] w-full max-w-md shadow-2xl relative overflow-hidden"
              onClick={e => e.stopPropagation()}
            >
              <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <h2 className="text-2xl font-black text-slate-800 tracking-tight flex items-center gap-3">
                   <div className="w-10 h-10 bg-white rounded-2xl shadow-sm border border-slate-100 flex items-center justify-center text-blue-600"><Settings size={20}/></div>
                   Targets
                </h2>
                <button onClick={() => setConfigModalOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors"><X size={24} /></button>
              </div>
              <div className="p-8 space-y-6 max-h-[60vh] overflow-y-auto">
                <p className="text-sm text-slate-500 leading-relaxed font-medium">Adjust the ideal session counts for this schedule. The auto-builder will prioritize filling slots based on these goals.</p>
                
                {Object.entries(distributionTargets).map(([type, config]) => (
                  <div key={type} className="flex items-center justify-between group p-2 hover:bg-slate-50 rounded-2xl transition-colors">
                    <div>
                      <span className={cn(
                        "text-[9px] font-black uppercase px-2 py-1 rounded-lg border",
                        TYPE_COLORS[type] || 'bg-slate-100 text-slate-500'
                      )}>
                        {type}
                      </span>
                      <p className="text-[10px] text-slate-400 mt-1 font-bold">Standard length: {config.duration}m</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <input 
                        type="number" 
                        min="0"
                        value={config.target}
                        onChange={(e) => updateTarget(type, e.target.value)}
                        className="w-16 h-10 border border-slate-200 rounded-2xl text-center font-black text-slate-800 bg-white shadow-sm focus:ring-4 focus:ring-blue-100 outline-none transition-all"
                      />
                    </div>
                  </div>
                ))}
              </div>
              <div className="p-6 bg-slate-50 flex items-center justify-between border-t border-slate-100">
                <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-4">NY EVENT 2026</div>
                <button 
                  onClick={() => setConfigModalOpen(false)}
                  className="px-8 py-3 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-[0.2em] shadow-xl hover:bg-slate-800 active:scale-95 transition-all"
                >
                  Save Config
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}

const activeWorkshops = ['AI-Ops', 'Kubernetes', 'KCD2026', 'NYC'];
