/**
 * User and Player related type definitions
 */

export interface Player {
  name: string;
  attendance: number;
  kills: number;
  deaths: number;
  killFame: number;
  deathFame: number;
  fameRatio: number; // Calculated field
  totalFame: number; // Calculated field
  gvgKills: number;
  gvgDeaths: number;
  // Additional API fields
  lastBattle?: string;
  heal?: number;
  damage?: number;
  avgIp?: number;
  roles?: number[];
  guildName?: string;
  allianceName?: string;
}

export interface PlayerFormatFunction {
  (player: Player, index: number): string;
}

export interface RoleStats {
  role: string;
  total: number;
  percentage: number;
}

export interface RolePlayerInfo {
  role: string;
  players: Player[];
}

/**
 * Albion Online API types for guild membership validation
 */
export interface AlbionSearchResponse {
  guilds: AlbionGuild[];
  players: AlbionPlayer[];
}

export interface AlbionPlayer {
  Id: string;
  Name: string;
  GuildName: string;
  GuildId: string;
  AllianceName: string;
  AllianceId: string;
  Avatar: string;
  AvatarRing: string;
  KillFame: number;
  DeathFame: number;
  FameRatio: number;
}

export interface AlbionGuild {
  Id: string;
  Name: string;
  AllianceName: string;
  AllianceId: string;
  KillFame: number;
  DeathFame: number;
  FameRatio: number;
}

/**
 * Guild member API response types
 */
export interface GuildMember {
  AverageItemPower: number;
  Equipment: {
    MainHand: any;
    OffHand: any;
    Head: any;
    Armor: any;
    Shoes: any;
    Bag: any;
    Cape: any;
    Mount: any;
    Potion: any;
    Food: any;
  };
  Inventory: any[];
  Name: string;
  Id: string;
  GuildName: string;
  GuildId: string;
  AllianceName: string | null;
  AllianceId: string;
  AllianceTag: string;
  Avatar: string;
  AvatarRing: string;
  DeathFame: number;
  KillFame: number;
  FameRatio: number;
  LifetimeStatistics: {
    PvE: any;
    Gathering: any;
    Crafting: any;
    CrystalLeague: number;
    FishingFame: number;
    FarmingFame: number;
    Timestamp: string;
  };
}

export type GuildMembersResponse = GuildMember[];
