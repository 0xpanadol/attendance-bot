/**
 * Attendance and guild statistics related type definitions
 */

import { Player } from './user.js';

export interface AttendanceData {
  players: Player[];
  totalPlayers: number;
  startDate: string;
  endDate: string;
  threshold: number;
}

export interface PlayerLookupData {
  player: Player | null;
  startDate: string;
  endDate: string;
}

export interface TopPlayersData {
  players: Player[];
  startDate: string;
  endDate: string;
  metric: string;
}

export interface GuildStats {
  totalPlayers: number;
  averageAttendance: number;
  totalKills: number;
  totalDeaths: number;
  totalKillFame: number;
  totalDeathFame: number;
  totalFame: number;
  averageFameRatio: number;
  playersWithLowAttendance: number;
  playersWithGoodAttendance: number;
  topAttendancePlayer: Player;
  topKillFamePlayer: Player;
}

export interface GuildStatsData {
  stats: GuildStats;
  startDate: string;
  endDate: string;
}

export interface InactivePlayersData {
  players: Player[];
  totalPlayers: number;
  startDate: string;
  endDate: string;
  daysSinceLastBattle: number;
}

export interface PerformanceStatsData {
  players: Player[];
  metric: string;
  startDate: string;
  endDate: string;
}

export interface PingData {
  players: Player[];
  foundMembers: Map<string, any>;
  totalPlayers: number;
  startDate: string;
  endDate: string;
  threshold: number;
}
