import { Slot } from '../types';

export const INITIAL_SLOTS: Slot[] = [
  // THE FORUM - KEYNOTES
  { id: 'f1', time: '09:00 AM - 09:25 AM', room: 'The Forum', allowedTypes: ['Keynote Session', 'Sponsored Keynote'], sessionId: null },
  { id: 'f2', time: '09:30 AM - 09:55 AM', room: 'The Forum', allowedTypes: ['Keynote Session'], sessionId: null },
  { id: 'f3', time: '10:00 AM - 10:25 AM', room: 'The Forum', allowedTypes: ['Session'], sessionId: null },
  
  // THE EAST HUB - SESSIONS & LIGHTNING
  { id: 'e1', time: '10:00 AM - 10:25 AM', room: 'The East Hub', allowedTypes: ['Session', 'Lightning Talk'], sessionId: null },
  { id: 'e2', time: '10:30 AM - 10:55 AM', room: 'The East Hub', allowedTypes: ['Session', 'Lightning Talk'], sessionId: null },
  { id: 'e3', time: '11:00 AM - 11:25 AM', room: 'The East Hub', allowedTypes: ['Session', 'Panel'], sessionId: null },
  { id: 'e4', time: '11:30 AM - 11:55 AM', room: 'The East Hub', allowedTypes: ['Session', 'Panel'], sessionId: null },
  
  // MEZZANINE - ROUNDTABLES
  { id: 'm1', time: '10:00 AM - 10:50 AM', room: 'Mezzanine', allowedTypes: ['Roundtable', 'Panel'], sessionId: null },
  { id: 'm2', time: '11:00 AM - 11:50 AM', room: 'Mezzanine', allowedTypes: ['Roundtable', 'Panel'], sessionId: null },
  { id: 'm3', time: '01:00 PM - 01:50 PM', room: 'Mezzanine', allowedTypes: ['Roundtable'], sessionId: null },
];
