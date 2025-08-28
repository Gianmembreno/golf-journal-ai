export interface GolfCourse {
  id: string;
  name: string;
  location: string;
  holes: number;
  par: number;
  description?: string;
  createdAt: string;
}

export interface HoleData {
  holeNumber: number;
  par: number;
  strokes: number;
  notes?: string;
  highlights?: string;
  difficulties?: string;
}

export type EntryType = 'round' | 'hole' | 'match';

export interface BaseJournalEntry {
  id: string;
  type: EntryType;
  title: string;
  date: string;
  location: string;
  notes?: string;
  createdAt: string;
}

export interface RoundEntry extends BaseJournalEntry {
  type: 'round';
  courseId?: string;
  courseName: string;
  totalScore: number;
  totalPar: number;
  holes: HoleData[];
  weather?: string;
}

export interface HoleEntry extends BaseJournalEntry {
  type: 'hole';
  holeNumber: number;
  par: number;
  strokes: number;
  clubUsed?: string;
  highlights?: string;
  difficulties?: string;
}

export interface MatchEntry extends BaseJournalEntry {
  type: 'match';
  opponent: string;
  result: 'won' | 'lost' | 'tied';
  yourScore: number;
  opponentScore: number;
  format: string; // e.g., "Match Play", "Stroke Play", etc.
}

export type JournalEntry = RoundEntry | HoleEntry | MatchEntry;

// Legacy interface for backward compatibility
export interface LegacyJournalEntry {
  id: string;
  courseId: string;
  courseName: string;
  title: string;
  date: string;
  totalScore: number;
  totalPar: number;
  holes: HoleData[];
  weather?: string;
  overallNotes?: string;
  createdAt: string;
}

