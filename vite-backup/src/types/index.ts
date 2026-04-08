export interface Session {
  id: string;
  title: string;
  description: string;
  speaker: string;
  speakerBio: string;
  speakerImage: string;
  type: string;
  topic: string;
  score: number;
}

export interface Slot {
  id: string;
  time: string;
  room: string;
  allowedTypes: string[];
  sessionId: string | null;
}

export interface DistributionConfig {
  target: number;
  duration: number;
  color: string;
}

export type DistributionTargets = Record<string, DistributionConfig>;
