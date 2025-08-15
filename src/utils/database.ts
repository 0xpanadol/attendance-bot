/**
 * Database and API utility functions for Albion Online data
 */

import {
  Player,
  AttendanceData,
  PlayerLookupData,
  TopPlayersData,
  GuildStatsData,
  InactivePlayersData,
  PerformanceStatsData,
  RoleStats,
  RolePlayerInfo,
  GuildMembersResponse,
  GuildMember,
} from "../types/index.js";
import { getCurrentDate, getDateMinusDays } from "./date.js";

export const TARGET_GUILD_ID = process.env.TARGET_GUILD_ID || "HNWzt1KSQMSQ855Q9rLvSA";

/**
 * Process raw API data to calculate missing fields
 */
export function processPlayerData(rawPlayers: any[]): Player[] {
  return rawPlayers.map((player) => ({
    ...player,
    // Calculate missing fields from available data
    fameRatio: player.deathFame > 0 ? player.killFame / player.deathFame : player.killFame || 0,
    totalFame: (player.killFame || 0) + (player.deathFame || 0),
    // Ensure all fields have default values
    attendance: player.attendance || 0,
    kills: player.kills || 0,
    deaths: player.deaths || 0,
    killFame: player.killFame || 0,
    deathFame: player.deathFame || 0,
    gvgKills: player.gvgKills || 0,
    gvgDeaths: player.gvgDeaths || 0,
    heal: player.heal || 0,
    damage: player.damage || 0,
    avgIp: player.avgIp || 0,
  }));
}

/**
 * Validate API response structure
 */
export function validateApiResponse(data: any): boolean {
  if (!Array.isArray(data)) return false;

  const requiredFields = ["name", "attendance", "kills", "deaths", "killFame", "deathFame"];
  return data.length > 0 && data.every((player) => requiredFields.every((field) => field in player));
}

/**
 * Fetch guild attendance data from Albion Online API
 */
export async function fetchAttendanceData(startDate: string, endDate: string): Promise<Player[]> {
  const baseUrl = `https://api-next.albionbb.com/us/stats/guilds/${TARGET_GUILD_ID}`;
  const params = new URLSearchParams({
    start: startDate,
    end: endDate,
    minPlayers: "30",
  });

  const url = `${baseUrl}?${params.toString()}`;

  try {
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status} - ${response.statusText}`);
    }

    const rawData = (await response.json()) as any[];

    if (!validateApiResponse(rawData)) {
      throw new Error("Invalid API response structure");
    }

    // Process raw data to add calculated fields and defaults
    return processPlayerData(rawData);
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Failed to fetch attendance data: ${error.message}`);
    }
    throw new Error("Failed to fetch attendance data: Unknown error");
  }
}

/**
 * Get low attendance players data with configurable parameters
 */
export async function getLowAttendancePlayers(threshold: number = 10, days: number = 30): Promise<AttendanceData> {
  const endDate = getCurrentDate();
  const startDate = getDateMinusDays(new Date(), days);

  const allPlayers = await fetchAttendanceData(startDate, endDate);
  const lowAttendancePlayers = allPlayers.filter((player) => (player.attendance ?? 0) < threshold);

  // Filter out former guild members
  const filteredPlayers = await filterCurrentGuildMembers(lowAttendancePlayers);

  return {
    players: filteredPlayers.sort((a, b) => (a.attendance ?? 0) - (b.attendance ?? 0)),
    totalPlayers: allPlayers.length,
    startDate,
    endDate,
    threshold,
  };
}

/**
 * Get specific player data
 */
export async function getPlayerData(playerName: string, days: number = 30): Promise<PlayerLookupData> {
  const endDate = getCurrentDate();
  const startDate = getDateMinusDays(new Date(), days);

  const allPlayers = await fetchAttendanceData(startDate, endDate);
  const player = allPlayers.find((p) => p.name.toLowerCase().includes(playerName.toLowerCase()));

  return {
    player: player || null,
    startDate,
    endDate,
  };
}

/**
 * Get top players by specified metric
 */
export async function getTopPlayers(
  metric: string = "attendance",
  count: number = 10,
  days: number = 30
): Promise<TopPlayersData> {
  const endDate = getCurrentDate();
  const startDate = getDateMinusDays(new Date(), days);

  const allPlayers = await fetchAttendanceData(startDate, endDate);

  // Filter out former guild members first
  const currentGuildPlayers = await filterCurrentGuildMembers(allPlayers);

  // Sort players by the specified metric
  const sortedPlayers = currentGuildPlayers.sort((a, b) => {
    const aValue = (a[metric as keyof Player] as number) ?? 0;
    const bValue = (b[metric as keyof Player] as number) ?? 0;
    return bValue - aValue; // Descending order
  });

  return {
    players: sortedPlayers.slice(0, count),
    startDate,
    endDate,
    metric,
  };
}

/**
 * Get guild statistics
 */
export async function getGuildStats(days: number = 30): Promise<GuildStatsData> {
  const endDate = getCurrentDate();
  const startDate = getDateMinusDays(new Date(), days);

  const allPlayersRaw = await fetchAttendanceData(startDate, endDate);

  // Filter to only include current guild members
  const allPlayers = await filterCurrentGuildMembers(allPlayersRaw);

  const stats = {
    totalPlayers: allPlayers.length,
    averageAttendance:
      Math.round((allPlayers.reduce((sum, p) => sum + (p.attendance ?? 0), 0) / allPlayers.length) * 100) / 100,
    totalKills: allPlayers.reduce((sum, p) => sum + (p.kills ?? 0), 0),
    totalDeaths: allPlayers.reduce((sum, p) => sum + (p.deaths ?? 0), 0),
    totalKillFame: allPlayers.reduce((sum, p) => sum + (p.killFame ?? 0), 0),
    totalDeathFame: allPlayers.reduce((sum, p) => sum + (p.deathFame ?? 0), 0),
    totalFame: allPlayers.reduce((sum, p) => sum + (p.totalFame ?? 0), 0),
    averageFameRatio:
      Math.round((allPlayers.reduce((sum, p) => sum + (p.fameRatio ?? 0), 0) / allPlayers.length) * 100) / 100,
    playersWithLowAttendance: allPlayers.filter((p) => (p.attendance ?? 0) < 10).length,
    playersWithGoodAttendance: allPlayers.filter((p) => (p.attendance ?? 0) >= 10).length,
    topAttendancePlayer: allPlayers.reduce(
      (max, p) => ((p.attendance ?? 0) > (max.attendance ?? 0) ? p : max),
      allPlayers[0]
    ),
    topKillFamePlayer: allPlayers.reduce(
      (max, p) => ((p.killFame ?? 0) > (max.killFame ?? 0) ? p : max),
      allPlayers[0]
    ),
  };

  return {
    stats,
    startDate,
    endDate,
  };
}

/**
 * Get inactive players (haven't battled recently)
 */
export async function getInactivePlayers(
  daysSinceLastBattle: number = 7,
  attendancePeriod: number = 30
): Promise<InactivePlayersData> {
  const endDate = getCurrentDate();
  const startDate = getDateMinusDays(new Date(), attendancePeriod);

  const allPlayers = await fetchAttendanceData(startDate, endDate);
  const cutoffDate = new Date(Date.now() - daysSinceLastBattle * 24 * 60 * 60 * 1000);

  const inactivePlayers = allPlayers.filter((player) => {
    if (!player.lastBattle) return true; // No battle data = inactive
    return new Date(player.lastBattle) < cutoffDate;
  });

  // Filter out former guild members
  const filteredPlayers = await filterCurrentGuildMembers(inactivePlayers);

  return {
    players: filteredPlayers.sort((a, b) => {
      const aDate = a.lastBattle ? new Date(a.lastBattle).getTime() : 0;
      const bDate = b.lastBattle ? new Date(b.lastBattle).getTime() : 0;
      return aDate - bDate; // Oldest first
    }),
    totalPlayers: allPlayers.length,
    startDate,
    endDate,
    daysSinceLastBattle,
  };
}

/**
 * Get role distribution analysis
 */
export async function getRoleAnalysis(days: number = 30): Promise<{
  roleStats: RoleStats[];
  topPlayersByRole: RolePlayerInfo[];
  startDate: string;
  endDate: string;
}> {
  const endDate = getCurrentDate();
  const startDate = getDateMinusDays(new Date(), days);

  const allPlayersRaw = await fetchAttendanceData(startDate, endDate);

  // Filter to only include current guild members
  const allPlayers = await filterCurrentGuildMembers(allPlayersRaw);

  const roleNames = ["Tank", "Healer", "Support", "DPS", "Ranged", "Other"];

  const roleStats = roleNames.map((name, index) => {
    const total = allPlayers.reduce((sum, p) => sum + (p.roles?.[index] || 0), 0);
    const totalBattles = allPlayers.reduce((sum, p) => sum + p.attendance, 0);
    return {
      role: name,
      total,
      percentage: totalBattles > 0 ? (total / totalBattles) * 100 : 0,
    };
  });

  const topPlayersByRole = roleNames.map((name, index) => ({
    role: name,
    players: allPlayers
      .filter((p) => (p.roles?.[index] || 0) > 0)
      .sort((a, b) => (b.roles?.[index] || 0) - (a.roles?.[index] || 0))
      .slice(0, 5),
  }));

  return {
    roleStats,
    topPlayersByRole,
    startDate,
    endDate,
  };
}

/**
 * Get performance statistics
 */
export async function getPerformanceStats(
  metric: string = "all",
  count: number = 10,
  days: number = 30
): Promise<PerformanceStatsData> {
  const endDate = getCurrentDate();
  const startDate = getDateMinusDays(new Date(), days);

  const allPlayersRaw = await fetchAttendanceData(startDate, endDate);

  // Filter to only include current guild members
  const allPlayers = await filterCurrentGuildMembers(allPlayersRaw);

  let sortedPlayers: Player[];

  switch (metric) {
    case "healing":
      sortedPlayers = allPlayers.sort((a, b) => (b.heal || 0) - (a.heal || 0));
      break;
    case "damage":
      sortedPlayers = allPlayers.sort((a, b) => (b.damage || 0) - (a.damage || 0));
      break;
    case "itempower":
      sortedPlayers = allPlayers.sort((a, b) => (b.avgIp || 0) - (a.avgIp || 0));
      break;
    default:
      // For "all", sort by a combined performance score
      sortedPlayers = allPlayers.sort((a, b) => {
        const aScore = (a.heal || 0) + (a.damage || 0) + (a.avgIp || 0) * 100;
        const bScore = (b.heal || 0) + (b.damage || 0) + (b.avgIp || 0) * 100;
        return bScore - aScore;
      });
  }

  return {
    players: sortedPlayers.slice(0, count),
    metric,
    startDate,
    endDate,
  };
}

/**
 * Guild membership validation using bulk API approach
 */
interface GuildMembersCacheEntry {
  memberNames: Set<string>;
  timestamp: number;
}

const guildMembersCache = new Map<string, GuildMembersCacheEntry>();
const GUILD_CACHE_TTL = 15 * 60 * 1000; // 15 minutes in milliseconds (guild membership changes less frequently)
const API_TIMEOUT = 10000; // 10 seconds timeout for API calls
const GUILD_ID = TARGET_GUILD_ID; // guild ID

/**
 * Fetch current guild members from Albion Online API
 */
export async function fetchCurrentGuildMembers(): Promise<Set<string>> {
  // Check cache first
  const cached = guildMembersCache.get(GUILD_ID);

  if (cached && Date.now() - cached.timestamp < GUILD_CACHE_TTL) {
    console.log(`📋 Using cached guild members (${cached.memberNames.size} members)`);
    return cached.memberNames;
  }

  try {
    console.log(`🔄 Fetching current guild members from API...`);

    const url = `https://gameinfo.albiononline.com/api/gameinfo/guilds/${GUILD_ID}/members`;

    // Create AbortController for timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), API_TIMEOUT);

    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent": "Discord-Bot-Attendance-Checker/1.0",
      },
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const guildMembers: GuildMembersResponse = (await response.json()) as GuildMembersResponse;

    // Extract member names into a Set for fast lookup
    const memberNames = new Set<string>();
    guildMembers.forEach((member: GuildMember) => {
      memberNames.add(member.Name);
    });

    console.log(`✅ Fetched ${memberNames.size} current guild members`);

    // Cache the result
    guildMembersCache.set(GUILD_ID, {
      memberNames,
      timestamp: Date.now(),
    });

    return memberNames;
  } catch (error: any) {
    console.error(`Failed to fetch guild members:`, error.message);

    // If API call fails, return empty set (graceful degradation - don't filter anyone)
    console.log(`⚠️ API failure - proceeding without filtering (graceful degradation)`);
    return new Set<string>();
  }
}

/**
 * Filter players to only include current guild members using bulk API approach
 */
export async function filterCurrentGuildMembers(players: Player[]): Promise<Player[]> {
  if (players.length === 0) {
    return players;
  }

  console.log(`🔍 Validating guild membership for ${players.length} players...`);

  // Fetch current guild members (uses cache if available)
  const currentMembers = await fetchCurrentGuildMembers();

  // If API failed and returned empty set, don't filter anyone (graceful degradation)
  if (currentMembers.size === 0) {
    console.log(`⚠️ No guild members data available - proceeding without filtering`);
    return players;
  }

  // Filter players to only include current guild members
  const filteredPlayers = players.filter((player) => {
    return currentMembers.has(player.name);
  });

  const filteredCount = players.length - filteredPlayers.length;
  if (filteredCount > 0) {
    console.log(`✅ Filtered out ${filteredCount} former guild members`);
  } else {
    console.log(`✅ All ${players.length} players are current guild members`);
  }

  return filteredPlayers;
}

/**
 * Test function to validate the guild membership system using bulk API approach
 * This can be called manually to test the validation
 */
export async function testGuildMembershipValidation(testPlayerName: string = "TestPlayer"): Promise<void> {
  console.log(`🧪 Testing guild membership validation for: ${testPlayerName}`);
  console.log(`🎯 Target guild: Militant (ID: ${GUILD_ID})`);

  try {
    // Test fetching guild members
    const currentMembers = await fetchCurrentGuildMembers();
    console.log(`✅ Fetched ${currentMembers.size} guild members`);

    // Test individual player validation
    const isValid = currentMembers.has(testPlayerName);
    console.log(`✅ Validation result for ${testPlayerName}: ${isValid ? "VALID" : "INVALID"} guild member`);

    // Test batch validation with mock players
    const testPlayers = [
      {
        name: testPlayerName,
        attendance: 10,
        kills: 5,
        deaths: 2,
        killFame: 1000,
        deathFame: 500,
        fameRatio: 2.0,
        totalFame: 1500,
        gvgKills: 1,
        gvgDeaths: 0,
      },
      {
        name: "NonExistentPlayer123",
        attendance: 5,
        kills: 1,
        deaths: 3,
        killFame: 200,
        deathFame: 600,
        fameRatio: 0.33,
        totalFame: 800,
        gvgKills: 0,
        gvgDeaths: 1,
      },
    ] as Player[];

    console.log(`🧪 Testing batch filtering for: ${testPlayers.map((p) => p.name).join(", ")}`);

    const filteredPlayers = await filterCurrentGuildMembers(testPlayers);
    console.log(
      `✅ Filtered result: ${filteredPlayers.length}/${testPlayers.length} players are current guild members`
    );

    filteredPlayers.forEach((player) => {
      console.log(`  - ${player.name}: VALID guild member`);
    });
  } catch (error: any) {
    console.error(`❌ Test failed:`, error.message);
  }
}
