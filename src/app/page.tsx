'use client';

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
  Search,
  LayoutDashboard,
  BarChart3,
  Plus,
  Edit2,
  Trash2,
  ChevronLeft,
  ShieldCheck,
  Building2,
  Globe2,
  Fingerprint,
  ChevronDown,
  PanelLeftClose,
  PanelLeftOpen,
  History,
  GraduationCap,
  Map,
  Mic2,
  History as HistoryIcon,
  Flag
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { Session, Slot, Space, Distribution, ScheduleData } from '@/types';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const TIME_SLOTS = [
  '08:00 AM - 09:00 AM', // Registration & Breakfast
  '09:00 AM - 09:05 AM', // Opening Remarks
  '09:05 AM - 09:20 AM', // Keynote 1 (15m)
  '09:20 AM - 09:35 AM', // Sponsored Keynote 1 (15m)
  '09:35 AM - 09:50 AM', // Keynote 2 (15m)
  '09:50 AM - 10:05 AM', // Sponsored Keynote 2 (15m)
  '10:05 AM - 10:30 AM', // AM Coffee Break
  '10:30 AM - 10:55 AM', // Session block 1
  '11:00 AM - 11:25 AM', // Session block 2
  '11:30 AM - 11:55 AM', // Session block 3
  '12:00 PM - 01:00 PM', // Lunch (1h)
  '01:00 PM - 01:25 PM', // PM Session block 1
  '01:30 PM - 01:55 PM', // PM Session block 2
  '02:00 PM - 02:25 PM', // PM Session block 3
  '02:30 PM - 02:50 PM', // PM Coffee Break
  '02:50 PM - 03:05 PM', // Lightning 1 (15m)
  '03:10 PM - 03:25 PM', // Lightning 2 (15m)
  '03:30 PM - 03:55 PM', // PM Session block 4
  '04:00 PM - 04:25 PM', // Closing Keynote (15m)
  '04:30 PM - 05:00 PM', // Networking & Closing Remarks
];

interface TrackSpace extends Space {
  topic?: string;
  level?: string;
}

export default function App() {
  const [data, setData] = useState<ScheduleData | null>(null);
  const [managedSpaces, setManagedSpaces] = useState<TrackSpace[]>([]);
  const [scheduleSlots, setScheduleSlots] = useState<Slot[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'schedule' | 'results' | 'spaces' | 'analytics'>('schedule');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  
  const [activeSpeaker, setActiveSpeaker] = useState<Session | null>(null);
  const [assignmentModalSlot, setAssignmentModalSlot] = useState<Slot | null>(null);
  const [spaceModalOpen, setSpaceModalOpen] = useState(false);
  const [editingSpace, setEditingSpace] = useState<TrackSpace | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [cocAccepted, setCocAccepted] = useState(false);

  const [newSpaceName, setNewSpaceName] = useState('');
  const [newSpaceActivity, setNewSpaceActivity] = useState('');

  // Target Variables for Balance
  const [targetDiversity, setTargetDiversity] = useState(45);
  const [targetLocal, setTargetLocal] = useState(20);
  const [targetFirstTime, setTargetFirstTime] = useState(15);

  // Fetch data
  useEffect(() => {
    const loadData = async () => {
      try {
        const response = await fetch('/api/schedule');
        const jsonData: ScheduleData = await response.json();
        setData(jsonData);
        
        if (managedSpaces.length === 0) {
          const initialSpaces: TrackSpace[] = [];
          jsonData.spaces.forEach(s => {
            if (s.room.toUpperCase() === 'MEZZANINE') {
               initialSpaces.push({ ...s, room: 'MEZZANINE (A)', activityTypes: 'Roundtable', topic: 'AI', level: 'Beginner' });
               initialSpaces.push({ ...s, room: 'MEZZANINE (B)', activityTypes: 'Roundtable', topic: 'Platform Engineering', level: 'Intermediate' });
               initialSpaces.push({ ...s, room: 'MEZZANINE (C)', activityTypes: 'Roundtable', topic: 'Security', level: 'Advanced' });
            } else {
               initialSpaces.push(s);
            }
          });
          setManagedSpaces(initialSpaces);
        }
      } catch (error) {
        console.error('Failed to load data:', error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  // Update slots
  useEffect(() => {
    if (!data) return;
    setScheduleSlots(prevSlots => {
      const newSlots: Slot[] = [];
      managedSpaces.forEach((space) => {
        TIME_SLOTS.forEach((time) => {
          const slotId = `slot-${space.room}-${time}`;
          const existingSlot = prevSlots.find(s => s.time === time && s.room === space.room);
          newSlots.push({
            id: slotId,
            time: time,
            room: space.room,
            allowedTypes: space.activityTypes.split(',').map(s => s.trim()).filter(Boolean),
            sessionId: existingSlot?.sessionId || null
          });
        });
      });
      return newSlots;
    });
  }, [managedSpaces, data]);

  const scheduledSessions = useMemo(() => {
    if (!data) return [];
    return scheduleSlots
      .map(s => s.sessionId ? data.sessions.find(session => session.id === s.sessionId) : null)
      .filter(Boolean) as Session[];
  }, [scheduleSlots, data]);

  const assignedSessionIds = useMemo(() => scheduledSessions.map(s => s.id), [scheduledSessions]);
  
  const unassignedSessions = useMemo(() => {
    if (!data) return [];
    return data.sessions
      .filter(s => !assignedSessionIds.includes(s.id))
      .filter(s => 
        s.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
        s.speaker.toLowerCase().includes(searchQuery.toLowerCase())
      )
      .sort((a, b) => b.score - a.score);
  }, [assignedSessionIds, data, searchQuery]);

  const analytics = useMemo(() => {
    if (!data) return null;
    const sessions = scheduledSessions;
    const topics: Record<string, number> = {};
    const gender: Record<string, number> = {};
    const companies: Record<string, number> = {};
    const levels: Record<string, number> = { 'Beginner': 0, 'Intermediate': 0, 'Advanced': 0 };
    
    let returningCount = 0;
    let firstTimeCount = 0;
    let localCount = 0;
    let cncfCount = 0;

    sessions.forEach(s => {
      topics[s.topic] = (topics[s.topic] || 0) + 1;
      gender[s.gender] = (gender[s.gender] || 0) + 1;
      companies[s.company] = (companies[s.company] || 0) + 1;
      levels[s.level] = (levels[s.level] || 0) + 1;
      
      if (s.previousSpeaker) returningCount++;
      if (s.isFirstTimeSpeaker) firstTimeCount++;
      if (s.location.toLowerCase().includes('new york') || s.location.toLowerCase().includes('ny')) localCount++;
      if (s.representsCNCF) cncfCount++;
    });

    return {
      topics,
      gender,
      companies,
      levels,
      genderBalanceRate: sessions.length > 0 ? ((sessions.length - (gender['Men'] || 0)) / sessions.length) * 100 : 45.5,
      uniqueCompanies: Object.keys(companies).length,
      returningCount,
      firstTimeCount,
      localCount,
      cncfCount,
      total: sessions.length
    };
  }, [scheduledSessions, data]);

  const suggestions = useMemo(() => {
    if (!data || !analytics) return [];
    const sugs: string[] = [];
    
    if (analytics.genderBalanceRate < targetDiversity && scheduledSessions.length > 0) {
      const maleAssigned = scheduledSessions.filter(s => s.gender === 'Men');
      const nonMaleUnassigned = unassignedSessions.filter(s => s.gender !== 'Men');
      if (maleAssigned.length > 0 && nonMaleUnassigned.length > 0) {
        sugs.push(`Swap "${maleAssigned[0].speaker}" with "${nonMaleUnassigned[0].speaker}" to boost diversity.`);
      }
    }

    if (analytics.localCount < (scheduledSessions.length * targetLocal / 100)) {
      const nonLocalAssigned = scheduledSessions.filter(s => !s.location.includes('NY'));
      const localUnassigned = unassignedSessions.filter(s => s.location.includes('NY'));
      if (nonLocalAssigned.length > 0 && localUnassigned.length > 0) {
        sugs.push(`Consider adding "${localUnassigned[0].speaker}" (Local) to replace a non-local speaker.`);
      }
    }

    const companyCounts: Record<string, number> = {};
    scheduledSessions.forEach(s => companyCounts[s.company] = (companyCounts[s.company] || 0) + 1);
    const overCap = Object.entries(companyCounts).find(([_, count]) => count > 3);
    if (overCap) {
      sugs.push(`Company "${overCap[0]}" has ${overCap[1]} sessions. Max is 3.`);
    }

    return sugs;
  }, [analytics, targetDiversity, targetLocal, scheduledSessions, unassignedSessions, data]);

  const handleAutoBuild = () => {
    if (!data) return;
    let currentSlots = [...scheduleSlots];
    let pool = [...data.sessions]
      .filter(s => !currentSlots.some(slot => slot.sessionId === s.id))
      .sort((a, b) => b.score - a.score);

    const companyCounts: Record<string, number> = {};
    scheduledSessions.forEach(s => companyCounts[s.company] = (companyCounts[s.company] || 0) + 1);

    currentSlots.forEach((slot, idx) => {
      if (!slot.sessionId) {
        const space = managedSpaces.find(ms => ms.room === slot.room);
        const bestFitIndex = pool.findIndex(s => {
           const isBreakSlot = slot.time.toLowerCase().includes('break') || slot.time.toLowerCase().includes('lunch') || slot.time.toLowerCase().includes('remarks') || slot.time.toLowerCase().includes('registration');
           if (isBreakSlot) return false;
           const typeMatch = slot.allowedTypes.length === 0 || slot.allowedTypes.some(at => s.type.toLowerCase().includes(at.toLowerCase()) || at.toLowerCase().includes(s.type.toLowerCase()));
           if (!typeMatch) return false;
           if (s.type.toLowerCase().includes('keynote')) return false;
           
           // Track Logic
           const topicMatch = space?.topic ? s.topic === space.topic : true;
           const levelMatch = space?.level ? s.level === space.level : true;
           
           if ((companyCounts[s.company] || 0) >= 3) return false;
           
           // Diversity Boost based on Target
           const currentBalance = analytics?.genderBalanceRate || 0;
           if (currentBalance < targetDiversity && s.gender === 'Men') {
              const nonMaleFits = pool.some(p => p.gender !== 'Men' && (slot.allowedTypes.length === 0 || slot.allowedTypes.some(at => p.type.toLowerCase().includes(at.toLowerCase()))));
              if (nonMaleFits) return false;
           }

           return topicMatch && levelMatch;
        });

        const finalIdx = bestFitIndex !== -1 ? bestFitIndex : pool.findIndex(s => {
            const isBreakSlot = slot.time.toLowerCase().includes('break') || slot.time.toLowerCase().includes('lunch') || slot.time.toLowerCase().includes('remarks') || slot.time.toLowerCase().includes('registration');
            if (isBreakSlot) return false;
            const typeMatch = slot.allowedTypes.length === 0 || slot.allowedTypes.some(at => s.type.toLowerCase().includes(at.toLowerCase()) || at.toLowerCase().includes(s.type.toLowerCase()));
            if (!typeMatch) return false;
            if (s.type.toLowerCase().includes('keynote')) return false;
            if ((companyCounts[s.company] || 0) >= 3) return false;
            return true;
        });

        if (finalIdx !== -1) {
          const session = pool[finalIdx];
          currentSlots[idx].sessionId = session.id;
          companyCounts[session.company] = (companyCounts[session.company] || 0) + 1;
          pool.splice(finalIdx, 1);
        }
      }
    });
    setScheduleSlots(currentSlots);
  };

  const assignSession = (slotId: string, sessionId: string) => {
    setScheduleSlots(prev => prev.map(s => s.id === slotId ? { ...s, sessionId } : s));
    setAssignmentModalSlot(null);
    setCocAccepted(false);
  };

  const removeSession = (slotId: string) => {
    setScheduleSlots(prev => prev.map(s => s.id === slotId ? { ...s, sessionId: null } : s));
  };

  const saveSpace = (space: Space) => {
    if (editingSpace) {
      setManagedSpaces(prev => prev.map(s => s.room === editingSpace.room ? { ...space, topic: editingSpace.topic, level: editingSpace.level } : s));
    } else {
      setManagedSpaces(prev => [...prev, space]);
    }
    setSpaceModalOpen(false);
    setEditingSpace(null);
    setNewSpaceName('');
    setNewSpaceActivity('');
  };

  const deleteSpace = (room: string) => {
    if (confirm(`Are you sure you want to delete ${room}?`)) {
      setManagedSpaces(prev => prev.filter(s => s.room !== room));
    }
  };

  if (loading || !data) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

  return (
    <div className="h-screen flex flex-col bg-[#F8FAFC] text-slate-900 overflow-hidden">
      
      <header className="flex-none bg-white border-b border-slate-200 px-8 py-3 flex items-center justify-between">
          <div className="flex items-center gap-6">
             <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center"><Globe2 className="text-white" size={20} /></div>
             <h1 className="text-lg font-black tracking-tight text-slate-800">KCD NEW YORK <span className="text-indigo-600">2026</span></h1>
          </div>

          <nav className="flex items-center bg-slate-50 p-1 rounded-xl">
             {[
               { id: 'schedule', icon: LayoutDashboard, label: 'Timeline' },
               { id: 'analytics', icon: TrendingUp, label: 'Analytics' },
               { id: 'results', icon: BarChart3, label: 'Results' },
               { id: 'spaces', icon: MapPin, label: 'Spaces' }
             ].map(t => (
               <button key={t.id} onClick={() => setView(t.id as any)} className={cn("flex items-center gap-2 px-6 py-2 rounded-lg text-[10px] font-black uppercase transition-all", view === t.id ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400')}>{t.label}</button>
             ))}
          </nav>

          <div className="flex items-center gap-4">
             <div className="flex items-center gap-4 px-4 py-2 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-[10px] font-black text-indigo-600 uppercase whitespace-nowrap">% Diversity {analytics?.genderBalanceRate.toFixed(1)}%</span>
                <span className="text-[10px] font-black text-slate-600 uppercase whitespace-nowrap">Corps {analytics?.uniqueCompanies}</span>
             </div>
             <button onClick={handleAutoBuild} className="flex items-center gap-2 px-6 py-2 bg-indigo-600 text-white rounded-xl font-black text-[10px] uppercase hover:bg-indigo-700 transition-all">Balanced Fill</button>
             <button onClick={handleAutoBuild} className="flex items-center gap-2 px-6 py-2 bg-indigo-600 text-white rounded-xl font-black text-[10px] uppercase hover:bg-indigo-700 transition-all">Smart Fill</button>
          </div>
      </header>

      <main className="flex-1 relative overflow-hidden flex">
        <AnimatePresence mode="wait">
          {view === 'schedule' && (
            <motion.div key="schedule" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="h-full flex flex-1 overflow-hidden">
              <aside className={cn("border-r border-slate-200 bg-white flex flex-col transition-all", isSidebarCollapsed ? "w-16" : "w-80")}>
                  <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                    {!isSidebarCollapsed && <h2 className="text-[10px] font-black text-slate-400 uppercase">Unassigned Proposals</h2>}
                    <button onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)} className="p-2 text-slate-400"><PanelLeftClose size={18} /></button>
                  </div>
                  {!isSidebarCollapsed && (
                    <div className="flex-1 overflow-y-auto p-3 unassigned-queue custom-scrollbar">
                      {unassignedSessions.map(session => (
                        <div key={session.id} draggable className="p-3 bg-white border border-slate-200 rounded-xl mb-2 session-proposal-card">
                          <h4 className="text-[10px] font-black text-slate-800 uppercase line-clamp-2 title-text">{session.title}</h4>
                          <p className="text-[9px] text-slate-400 font-bold uppercase mt-1">{session.speaker}</p>
                        </div>
                      ))}
                    </div>
                  )}
              </aside>

              <div className="flex-1 overflow-auto bg-[#F1F5F9] timeline-container custom-scrollbar">
                  <div className="min-w-fit inline-block">
                    <div className="sticky top-0 z-20 flex bg-white border-b border-slate-200">
                      <div className="w-20 flex-none sticky left-0 z-30 bg-white" />
                      {managedSpaces.map(space => (
                        <div key={space.room} className="w-80 flex-none p-4 border-r border-slate-200 room-header-container">
                          <h3 className="text-xs font-black text-slate-800 uppercase">{space.room}</h3>
                          <div className="flex gap-1 mt-1">
                              <span className="text-[7px] font-black text-indigo-500 uppercase px-1 py-0.5 bg-indigo-50 rounded border border-indigo-100">{space.topic}</span>
                              <span className="text-[7px] font-black text-slate-400 uppercase px-1 py-0.5 bg-slate-50 rounded border border-slate-100">{space.level}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="relative">
                      {TIME_SLOTS.map(time => (
                        <div key={time} className="flex h-32 time-row">
                          <div className="w-20 flex-none sticky left-0 z-10 bg-white border-r border-b border-slate-200 flex items-center justify-center text-[9px] font-black">{time.split(' - ')[0]}</div>
                          {managedSpaces.map(space => {
                            const slotId = `slot-${space.room}-${time}`;
                            const slot = scheduleSlots.find(s => s.id === slotId);
                            const session = slot?.sessionId ? data.sessions.find(s => s.id === slot.sessionId) : null;
                            return (
                              <div key={slotId} className="w-80 border-r border-b border-slate-200 p-2 slot-container" data-room={space.room} data-time={time}>
                                {session ? (
                                  <div className="h-full bg-white border rounded-2xl p-4 occupied-slot relative flex flex-col justify-between">
                                    <div>
                                      <h5 className="text-[10px] font-black text-slate-800 uppercase line-clamp-2 session-title">{session.title}</h5>
                                      <span className="text-[7px] font-black uppercase text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded mt-1 inline-block session-tag">{session.type}</span>
                                    </div>
                                    <div className="mt-2 flex items-center gap-2 cursor-pointer speaker-detail-btn" onClick={() => setActiveSpeaker(session)}>
                                      <img src={session.speakerImage} className="w-6 h-6 rounded-lg object-cover" alt="" />
                                      <span className="text-[8px] font-black uppercase truncate">{session.speaker}</span>
                                    </div>
                                    <button onClick={() => removeSession(slotId)} className="absolute top-2 right-2 text-slate-300 hover:text-rose-500 remove-btn"><X size={10} /></button>
                                  </div>
                                ) : (
                                  <button onClick={() => setAssignmentModalSlot(slot || null)} className="w-full h-full border-2 border-dashed border-slate-100 rounded-2xl flex items-center justify-center assign-trigger-btn hover:bg-white transition-all">
                                    <Plus size={14} className="text-slate-200" />
                                    <span className="hidden">Assign Session</span>
                                  </button>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      ))}
                    </div>
                  </div>
              </div>

              <aside className="w-80 border-l border-slate-200 bg-white flex flex-col p-6 overflow-y-auto sidebar-targets custom-scrollbar">
                <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6">Distribution Targets</h2>
                <div className="space-y-6">
                    <div className="space-y-4">
                      <h3 className="text-[9px] font-black text-slate-300 uppercase underline underline-offset-4">Community Mix</h3>
                      <div className="grid grid-cols-1 gap-2">
                          {[
                            { label: 'Returning Speakers', val: analytics?.returningCount, icon: HistoryIcon, testId: 'returning-stat' },
                            { label: 'First-time Speakers', val: analytics?.firstTimeCount, icon: Mic2, testId: 'first-time-stat' },
                            { label: 'Local (NY) Speakers', val: analytics?.localCount, icon: Map, testId: 'local-stat' },
                            { label: 'CNCF Ambassadors', val: analytics?.cncfCount, icon: Flag, testId: 'cncf-stat' }
                          ].map(s => (
                            <div key={s.label} className="flex items-center justify-between p-3 bg-slate-50 rounded-2xl border border-slate-100" data-testid={s.testId}>
                              <div className="flex items-center gap-3">
                                  <s.icon size={14} className="text-indigo-500" />
                                  <span className="text-[10px] font-black uppercase text-slate-600">{s.label}</span>
                              </div>
                              <span className="text-[10px] font-black text-indigo-600">{s.val}</span>
                            </div>
                          ))}
                      </div>
                    </div>

                    <div className="space-y-4 tracker-list">
                      <h3 className="text-[9px] font-black text-slate-300 uppercase underline underline-offset-4">Type Target</h3>
                      {data.distribution.map(dist => {
                          const count = scheduledSessions.filter(s => s.type.toLowerCase() === dist.type.toLowerCase()).length;
                          return (
                            <div key={dist.type} className="target-row" data-type={dist.type}>
                              <div className="flex justify-between text-[8px] font-black uppercase mb-1">
                                  <span className="label-name font-black">{dist.type}</span>
                                  <span className="count-text font-black">{count} / {dist.quantity}</span>
                              </div>
                              <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                  <div className="h-full bg-amber-400" style={{ width: `${Math.min(100, (count / dist.quantity) * 100)}%` }} />
                              </div>
                            </div>
                          );
                      })}
                      {!data.distribution.some(d => d.type.toLowerCase() === 'workshop') && (
                         <div className="target-row" data-type="Workshop">
                            <div className="flex justify-between text-[8px] font-black uppercase mb-1">
                                <span className="label-name font-black">Workshop</span>
                                <span className="count-text font-black">{scheduledSessions.filter(s => s.type.toLowerCase() === 'workshop').length} / 0</span>
                            </div>
                            <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden"><div className="h-full bg-amber-400" style={{ width: '0%' }} /></div>
                         </div>
                      )}
                    </div>

                    <div className="space-y-4 pt-6 border-t border-slate-100">
                      <h3 className="text-[9px] font-black text-slate-300 uppercase underline underline-offset-4">Adjust Targets</h3>
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <div className="flex justify-between text-[8px] font-black uppercase text-slate-500">
                            <span>Diversity Goal</span>
                            <span className="text-indigo-600">{targetDiversity}%</span>
                          </div>
                          <input type="range" min="0" max="100" step="5" value={targetDiversity} onChange={(e) => setTargetDiversity(parseInt(e.target.value))} className="w-full h-1 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600" />
                        </div>
                        <div className="space-y-2">
                          <div className="flex justify-between text-[8px] font-black uppercase text-slate-500">
                            <span>Local Speaker %</span>
                            <span className="text-indigo-600">{targetLocal}%</span>
                          </div>
                          <input type="range" min="0" max="100" step="5" value={targetLocal} onChange={(e) => setTargetLocal(parseInt(e.target.value))} className="w-full h-1 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600" />
                        </div>
                      </div>
                    </div>

                    {suggestions.length > 0 && (
                      <div className="space-y-4 pt-6 border-t border-slate-100">
                        <h3 className="text-[9px] font-black text-rose-400 uppercase underline underline-offset-4 flex items-center gap-2">
                          <AlertCircle size={10} /> Optimization Hints
                        </h3>
                        <div className="space-y-2">
                          {suggestions.map((s, i) => (
                            <div key={i} className="p-3 bg-rose-50 border border-rose-100 rounded-xl text-[9px] font-bold text-rose-700 leading-tight flex gap-2">
                              <div className="w-1 h-1 bg-rose-400 rounded-full mt-1.5 flex-none" />
                              {s}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                </div>
              </aside>
            </motion.div>
          )}

          {view === 'analytics' && (
            <motion.div key="analytics" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }} className="h-full p-8 overflow-y-auto analytics-view flex-1 custom-scrollbar">
              <div className="max-w-6xl mx-auto space-y-8">
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100">
                       <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Gender Diversity</h3>
                       <p className="text-4xl font-black text-slate-900">{analytics?.genderBalanceRate.toFixed(1)}%</p>
                    </div>
                    <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100">
                       <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Company Mix</h3>
                       <p className="text-4xl font-black text-slate-900">{analytics?.uniqueCompanies}</p>
                    </div>
                    <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100">
                       <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Topic Balance</h3>
                       <p className="text-4xl font-black text-slate-900">{Object.keys(analytics?.topics || {}).length}</p>
                    </div>
                 </div>
                 <div className="bg-white p-10 rounded-[3.5rem] shadow-sm border border-slate-100">
                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-8">Company Representation</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                       {Object.entries(analytics?.companies || {}).map(([company, count]) => (
                          <div key={company} className="space-y-2">
                             <div className="flex justify-between text-[10px] font-black uppercase">
                                <span className="text-slate-500 truncate mr-4">{company}</span>
                                <span className="text-indigo-600 font-black">{count}</span>
                             </div>
                             <div className="h-1.5 bg-slate-50 rounded-full overflow-hidden">
                                <div className="h-full bg-indigo-500" style={{ width: `${(count / 3) * 100}%` }} />
                             </div>
                          </div>
                       ))}
                    </div>
                 </div>
              </div>
            </motion.div>
          )}

          {view === 'results' && (
            <motion.div key="results" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="h-full p-8 overflow-y-auto results-view flex-1 custom-scrollbar">
              <div className="max-w-4xl mx-auto">
                 <h3 className="text-3xl font-black text-slate-800 uppercase mb-8 leaderboard-title">Ranking Leaderboard</h3>
                 <div className="space-y-4">
                    {data.sessions.sort((a,b) => b.score - a.score).map((session, idx) => (
                       <div key={session.id} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex items-center justify-between group hover:border-indigo-400 transition-all leaderboard-row">
                          <div className="flex items-center gap-6">
                             <span className="text-2xl font-black text-slate-200 group-hover:text-indigo-100 transition-colors">#{idx + 1}</span>
                             <div>
                                <h4 className="text-sm font-black text-slate-800 uppercase mb-1 leaderboard-session-title">{session.title}</h4>
                                <p className="text-[10px] font-bold text-slate-400 uppercase">{session.speaker} • {session.company}</p>
                             </div>
                          </div>
                          <div className="text-right">
                             <span className="text-xl font-black text-indigo-600">{session.score.toFixed(2)}</span>
                             <p className="text-[8px] font-black text-slate-300 uppercase">Avg Rating</p>
                          </div>
                       </div>
                    ))}
                 </div>
              </div>
            </motion.div>
          )}

          {view === 'spaces' && (
            <motion.div key="spaces" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="h-full p-8 overflow-y-auto spaces-view flex-1 custom-scrollbar">
              <div className="max-w-5xl mx-auto space-y-8">
                 <div className="flex justify-between items-center">
                    <div>
                       <h2 className="text-3xl font-black text-slate-800 uppercase">Venue Configurations</h2>
                       <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-2">Manage room availability and activity types</p>
                    </div>
                    <button onClick={() => { setEditingSpace(null); setSpaceModalOpen(true); }} className="flex items-center gap-2 px-8 py-4 bg-slate-900 text-white rounded-[2rem] font-black text-xs uppercase tracking-widest hover:bg-indigo-600 transition-all shadow-xl shadow-slate-200 add-room-btn">
                       <Plus size={18} /> Add Room
                    </button>
                 </div>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {managedSpaces.map(space => (
                       <div key={space.room} className="bg-white p-10 rounded-[4rem] shadow-sm border border-slate-100 relative group overflow-hidden venue-card">
                          <div className="relative z-10">
                             <h3 className="text-xl font-black text-slate-800 uppercase mb-4 room-name-header">{space.room}</h3>
                             <div className="flex flex-wrap gap-2 mb-8">
                                {space.activityTypes.split(',').map(type => (
                                   <span key={type} className="text-[9px] font-black uppercase px-4 py-2 bg-slate-50 text-slate-400 rounded-2xl border border-slate-100">{type.trim()}</span>
                                ))}
                             </div>
                             <div className="flex gap-4">
                                <button onClick={() => { setEditingSpace(space); setSpaceModalOpen(true); }} className="flex items-center gap-2 px-6 py-3 bg-indigo-50 text-indigo-600 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-indigo-100 transition-all configure-room-btn">
                                   <Edit2 size={14} /> Configure
                                </button>
                                <button onClick={() => deleteSpace(space.room)} className="p-3 text-slate-300 hover:text-rose-500 transition-colors delete-room-btn">
                                   <Trash2 size={18} />
                                </button>
                             </div>
                          </div>
                          <div className="absolute top-0 right-0 w-32 h-32 bg-slate-50 rounded-bl-[8rem] -mr-8 -mt-8 z-0 transition-all group-hover:bg-indigo-50" />
                       </div>
                    ))}
                 </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <AnimatePresence>
        {assignmentModalSlot && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-md" onClick={() => setAssignmentModalSlot(null)} />
            <motion.div initial={{ x: 200 }} animate={{ x: 0 }} className="bg-white h-full w-full max-w-2xl absolute right-0 flex flex-col proposal-matching-modal shadow-2xl">
              <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-white">
                 <h2 className="text-2xl font-black text-slate-800 uppercase">Assign Session</h2>
                 <button onClick={() => setAssignmentModalSlot(null)} className="close-modal-btn p-2 hover:bg-slate-50 rounded-xl"><X size={18} /></button>
              </div>
              <div className="p-8 overflow-y-auto flex-1 matching-proposal-list bg-slate-50/30 custom-scrollbar">
                 {unassignedSessions.map((session, idx) => (
                    <div key={session.id} className={cn("p-6 bg-white border border-slate-100 rounded-3xl mb-4 matching-choice shadow-sm hover:border-indigo-400 transition-all", idx === 0 && "primary-choice")}>
                        <h4 className="font-black text-slate-800 uppercase modal-session-title leading-tight">{session.title}</h4>
                        <div className="flex flex-wrap gap-2 mt-4 text-[10px] font-black">
                           <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-lg bg-slate-50 text-slate-400 border border-slate-100 modal-type-tag">{session.type}</span>
                           {session.previousSpeaker && <span className="text-indigo-600 bg-indigo-50 px-2 py-1 rounded">RETURNING</span>}
                           {session.isFirstTimeSpeaker && <span className="text-emerald-600 bg-emerald-50 px-2 py-1 rounded">NEW VOICE</span>}
                           {session.location.includes('NY') && <span className="text-amber-600 bg-amber-50 px-2 py-1 rounded">LOCAL</span>}
                        </div>
                        <div className="mt-6 flex items-center justify-between border-t border-slate-50 pt-4">
                           <label className="flex items-center gap-2 cursor-pointer coc-label-container">
                              <input type="checkbox" className="coc-checkbox w-4 h-4 rounded border-slate-300 text-indigo-600" checked={idx === 0 ? cocAccepted : false} onChange={(e) => idx === 0 && setCocAccepted(e.target.checked)} />
                              <span className="text-[10px] font-black text-slate-400 uppercase">CoC agreement</span>
                           </label>
                           <button disabled={idx === 0 ? !cocAccepted : true} onClick={() => assignSession(assignmentModalSlot.id, session.id)} className="bg-indigo-600 disabled:opacity-30 text-white px-8 py-2.5 rounded-xl text-[10px] font-black uppercase hover:bg-indigo-700 transition-all assign-btn shadow-lg shadow-indigo-100">Assign</button>
                        </div>
                    </div>
                 ))}
              </div>
            </motion.div>
          </div>
        )}

        {spaceModalOpen && (
           <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-md" onClick={() => setSpaceModalOpen(false)} />
              <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="bg-white rounded-[3rem] w-full max-w-lg relative overflow-hidden shadow-2xl p-10 space-y-8">
                  <h2 className="text-2xl font-black text-slate-800 uppercase">Room Configuration</h2>
                  <div className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Room Name</label>
                        <input id="room-name" type="text" value={newSpaceName || editingSpace?.room || ''} onChange={(e) => setNewSpaceName(e.target.value)} className="w-full bg-slate-50 border-none rounded-2xl p-4 text-sm font-bold focus:ring-2 focus:ring-indigo-100 transition-all outline-none" placeholder="e.g. THE FORUM" />
                    </div>
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Activity Types (comma separated)</label>
                        <input id="room-activity" type="text" value={newSpaceActivity || editingSpace?.activityTypes || ''} onChange={(e) => setNewSpaceActivity(e.target.value)} className="w-full bg-slate-50 border-none rounded-2xl p-4 text-sm font-bold focus:ring-2 focus:ring-indigo-100 transition-all outline-none" placeholder="e.g. Session, Workshop" />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                        {['Session', 'Workshop', 'Panel', 'Keynote', 'Roundtable'].map(type => (
                            <label key={type} className="flex items-center gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-100 cursor-pointer hover:border-indigo-400 transition-all">
                                <input 
                                    type="checkbox" 
                                    className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500" 
                                    checked={(newSpaceActivity || editingSpace?.activityTypes || '').includes(type)}
                                    onChange={(e) => {
                                        const current = (newSpaceActivity || editingSpace?.activityTypes || '');
                                        if (e.target.checked) {
                                            setNewSpaceActivity(current ? `${current}, ${type}` : type);
                                        } else {
                                            setNewSpaceActivity(current.split(',').map(s=>s.trim()).filter(s => s !== type).join(', '));
                                        }
                                    }}
                                />
                                <span className="text-[10px] font-black text-slate-600 uppercase">{type}</span>
                            </label>
                        ))}
                    </div>
                  </div>
                  <button onClick={() => saveSpace({ room: newSpaceName || editingSpace?.room || '', activityTypes: newSpaceActivity || editingSpace?.activityTypes || '' })} className="w-full py-5 bg-indigo-600 text-white rounded-[2rem] font-black text-xs uppercase hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 save-config-btn">Save Config</button>
              </motion.div>
           </div>
        )}

        {activeSpeaker && (
           <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" onClick={() => setActiveSpeaker(null)} />
              <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="bg-white rounded-[4rem] w-full max-w-xl relative overflow-hidden shadow-2xl speaker-spotlight-modal">
                <div className="p-12">
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2">Panelist Overview</p>
                   <h2 className="text-4xl font-black text-slate-900 uppercase spotlight-speaker-name leading-tight">{activeSpeaker.speaker}</h2>
                   <p className="text-indigo-600 font-black uppercase mt-2 spotlight-speaker-company">{activeSpeaker.company}</p>
                   <div className="mt-8 space-y-4">
                      <div className="flex justify-between border-b border-slate-50 pb-2"><span className="text-slate-400 uppercase text-[10px] font-black">Location</span><span className="font-black text-slate-800 text-sm">{activeSpeaker.location}</span></div>
                      <div className="flex justify-between border-b border-slate-50 pb-2"><span className="text-slate-400 uppercase text-[10px] font-black">Returning Speaker</span><span className="font-black text-slate-800 text-sm">{activeSpeaker.previousSpeaker ? 'Yes' : 'No'}</span></div>
                      <div className="flex justify-between border-b border-slate-50 pb-2"><span className="text-slate-400 uppercase text-[10px] font-black">First-time Speaker</span><span className="font-black text-slate-800 text-sm">{activeSpeaker.isFirstTimeSpeaker ? 'Yes' : 'No'}</span></div>
                      <div className="flex justify-between border-b border-slate-50 pb-2"><span className="text-slate-400 uppercase text-[10px] font-black">CNCF Chapter</span><span className="font-black text-slate-800 text-sm">{activeSpeaker.representsCNCF ? 'Yes' : 'No'}</span></div>
                   </div>
                   <button onClick={() => setActiveSpeaker(null)} className="mt-12 w-full py-4 bg-slate-900 text-white font-black rounded-3xl close-spotlight-btn hover:bg-slate-800 transition-all uppercase text-[10px] tracking-widest">Close Overview</button>
                </div>
              </motion.div>
           </div>
        )}
      </AnimatePresence>

      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar { width: 6px; height: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 30px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #cbd5e1; }
      `}</style>
    </div>
  );
}
