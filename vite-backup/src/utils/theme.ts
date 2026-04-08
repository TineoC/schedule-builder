export const ROOM_COLORS = {
  'The Forum': 'bg-indigo-50/50 border-indigo-200/50 hover:border-indigo-400/50 transition-colors',
  'The East Hub': 'bg-blue-50/50 border-blue-200/50 hover:border-blue-400/50 transition-colors',
  'Mezzanine': 'bg-emerald-50/50 border-emerald-200/50 hover:border-emerald-400/50 transition-colors'
};

export const TYPE_COLORS: Record<string, string> = {
  'Keynote Session': 'bg-purple-500/10 text-purple-700 border-purple-200',
  'Session': 'bg-blue-500/10 text-blue-700 border-blue-200',
  'Roundtable': 'bg-emerald-500/10 text-emerald-700 border-emerald-200',
  'Sponsored Session': 'bg-orange-500/10 text-orange-700 border-orange-200',
  'Lightning Talk': 'bg-amber-500/10 text-amber-700 border-amber-200',
  'Panel': 'bg-rose-500/10 text-rose-700 border-rose-200',
  'Sponsored Keynote': 'bg-indigo-500/10 text-indigo-700 border-indigo-200',
};

export const INITIAL_DISTRIBUTION: Record<string, { target: number, duration: number, color: string }> = {
  'Keynote Session': { target: 3, duration: 15, color: 'bg-purple-500' },
  'Sponsored Keynote': { target: 1, duration: 5, color: 'bg-indigo-500' },
  'Session': { target: 12, duration: 25, color: 'bg-blue-500' },
  'Roundtable': { target: 3, duration: 50, color: 'bg-emerald-500' },
  'Panel': { target: 3, duration: 45, color: 'bg-rose-500' },
  'Lightning Talk': { target: 15, duration: 10, color: 'bg-amber-500' },
};
