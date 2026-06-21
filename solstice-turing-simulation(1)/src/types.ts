export type CharacterId = 'A' | 'B' | 'C' | 'T';

export type Judgment = 'HUMAN' | 'AI' | null;

export type GameState = 'INTRO' | 'PLAYING' | 'REPORT_CARD';

export interface Message {
  sender: 'PLAYER' | 'A' | 'B' | 'C' | 'T' | 'SYSTEM';
  text: string;
  timestamp: string;
}

export interface CharacterStatic {
  id: CharacterId;
  name: string;
  codename: string;
  color: string; // Tailwind color class or color string label
  hexColor: number; // For three.js mesh
  accentColor: string; // Tailwind accent border/text
  bio: string;
  status: string;
  clues: string[];
  trueIdentity: 'HUMAN' | 'AI';
  role: string;
}
