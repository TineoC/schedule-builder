export interface Session {
  id: string;
  title: string;
  description: string;
  speaker: string;
  speakerBio: string;
  speakerImage: string;
  speakerTitle: string;
  
  // Advanced Metadata for Distribution & Diversity
  gender: string;           
  company: string;          
  topic: string;            
  level: string;            
  type: string;             
  ossProjects: string[];    
  ossInvolvement: string;   
  previousSpeaker: boolean; 
  score: number;
  median: number;
  
  // NEW: Compliance & Expanded Diversity
  cocAgreed: boolean;
  location: string;
  isFirstTimeSpeaker: boolean;
  sessionHistory: string;
  representsCNCF: boolean;
}

export interface Space {
  room: string;
  activityTypes: string;
}

export interface Distribution {
  type: string;
  quantity: number;
  duration: number;
}

export interface GlobalConfig {
  publishDate: string;
  closeDate: string;
  weeklyCheckins: string;
  maxSessionsPerCompany: number;
  travelDisclosure: string;
  topicTargets: Record<string, number>;
}

export interface Slot {
  id: string;
  time: string;
  room: string;
  allowedTypes: string[];
  sessionId: string | null;
}

export interface ScheduleData {
  sessions: Session[];
  spaces: Space[];
  distribution: Distribution[];
  config: GlobalConfig;
}
