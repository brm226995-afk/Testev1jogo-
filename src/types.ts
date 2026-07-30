export type Position = 'GK' | 'DEF' | 'MID' | 'ATK';

export interface FootballPlayer {
  id: string;
  name: string;
  position: Position;
  rating: number; // 1-100
  value: number; // in $
  wage: number; // in $ per match
  teamName?: string;
  stadiumName?: string;
  hair?: string;
  beard?: string;
  weight?: number;
  boots?: string;
  age?: number;
  nationality?: string;
  trainedThisMatch?: boolean;
}

export interface Message {
  id: string;
  sender: string;
  subject: string;
  body: string;
  read: boolean;
  day: number;
}

export interface LeagueTeam {
  name: string;
  points: number;
  played: number;
  wins: number;
  draws: number;
  losses: number;
  tier: 'A' | 'B';
}

export interface PlayerProfile {
  name: string;
  rating: number;
  contractMonths: number;
  currentTeam: string;
}

export interface GameState {
  balance: number;
  day: number;
  squad: FootballPlayer[];
  managerName: string;
  teamName: string;
  stadiumName?: string;
  messages: Message[];
  league: LeagueTeam[];
  trophies: string[];
  staff: {
    assistant: boolean;
    doctor: boolean;
    physio: boolean;
    scout: boolean;
  };
  startDate: string;
  playerProfile?: PlayerProfile;
  energy: number;
  mode?: 'LEAGUE' | 'COPA' | 'COPA_TERRA' | 'OLIMPIADAS';
  copaPlayed?: number;
  stadiumLevel?: number;
  ticketPrice?: number;
  activeSponsor?: string;
  isDirector?: boolean;
  president?: { name: string, age: number, salary: number, termMonths: number };
  sponsorProgress?: number;
  fundsRequestedDay?: number;
  nationalPlayerId?: string;
  kitSupplier?: string;
  shirtPrice?: number;
  fanMembershipPrice?: number;
  fanMembershipCount?: number;
  fanMembershipPerks?: boolean;
}

export interface MatchResult {
  homeScore: number;
  awayScore: number;
  opponentName: string;
  events?: { time: number, type: 'GOAL' | 'YELLOW_CARD' | 'RED_CARD' | 'INJURY', player: string, description: string }[];
}
