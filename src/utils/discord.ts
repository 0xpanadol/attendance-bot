/**
 * Discord-specific utility functions
 */

import { Guild, GuildMember } from 'discord.js';

/**
 * Find Discord members by Albion player names (without privileged intents)
 */
export async function findDiscordMembers(playerNames: string[], guild: Guild | null): Promise<Map<string, GuildMember>> {
  const memberMap = new Map<string, GuildMember>();

  try {
    // Check if guild exists
    if (!guild) {
      console.error("Guild is null or undefined");
      return memberMap;
    }

    // Without GuildMembers intent, we can only search for members we can see
    // This is a limitation but works for testing purposes
    for (const playerName of playerNames) {
      try {
        // Try to search for the member by username (this works without privileged intents)
        const members = await guild.members.search({ query: playerName, limit: 10 });

        if (members.size > 0) {
          // Find the best match
          let bestMatch: GuildMember | null = null;

          for (const [, member] of members) {
            // Exact username match (highest priority)
            if (
              member.user.username.toLowerCase() === playerName.toLowerCase() ||
              member.displayName.toLowerCase() === playerName.toLowerCase()
            ) {
              bestMatch = member;
              break;
            }

            // Partial match (lower priority)
            if (
              !bestMatch &&
              (member.user.username.toLowerCase().includes(playerName.toLowerCase()) ||
                member.displayName.toLowerCase().includes(playerName.toLowerCase()) ||
                playerName.toLowerCase().includes(member.user.username.toLowerCase()) ||
                playerName.toLowerCase().includes(member.displayName.toLowerCase()))
            ) {
              bestMatch = member;
            }
          }

          if (bestMatch) {
            memberMap.set(playerName, bestMatch);
          }
        }
      } catch (searchError: any) {
        console.log(`Could not search for member ${playerName}:`, searchError.message);
      }
    }
  } catch (error) {
    console.error("Error in findDiscordMembers:", error);
  }

  return memberMap;
}

/**
 * Format a number for display (with locale formatting)
 */
export function formatNumber(num: number): string {
  return num.toLocaleString();
}

/**
 * Format a fame ratio for display
 */
export function formatFameRatio(ratio: number): string {
  return ratio.toFixed(2);
}

/**
 * Get display value for a metric
 */
export function getMetricDisplayValue(value: number, metric: string): string {
  if (["killFame", "totalFame", "deathFame"].includes(metric)) {
    return formatNumber(value);
  }
  
  if (metric === "fameRatio") {
    return formatFameRatio(value);
  }
  
  return value.toString();
}

/**
 * Get metric display names
 */
export function getMetricDisplayName(metric: string): string {
  const metricDisplayNames: { [key: string]: string } = {
    attendance: "Attendance",
    killFame: "Kill Fame",
    totalFame: "Total Fame",
    fameRatio: "Fame Ratio",
    kills: "Kills",
    healing: "💚 Healing",
    damage: "⚔️ Damage",
    itempower: "⚡ Item Power",
    all: "🏆 Overall Performance",
  };

  return metricDisplayNames[metric] || metric;
}

/**
 * Truncate text to fit Discord field limits
 */
export function truncateText(text: string, maxLength: number = 1000): string {
  if (text.length <= maxLength) {
    return text;
  }
  
  return text.substring(0, maxLength - 3) + "...";
}

/**
 * Split text into chunks for Discord embed fields
 */
export function splitTextIntoChunks(text: string, maxLength: number = 1000): string[] {
  if (text.length <= maxLength) {
    return [text];
  }

  const chunks: string[] = [];
  let currentChunk = "";
  const lines = text.split("\n");

  for (const line of lines) {
    if (currentChunk.length + line.length + 1 > maxLength) {
      if (currentChunk) {
        chunks.push(currentChunk);
        currentChunk = line;
      } else {
        // Line is too long, split it
        chunks.push(line.substring(0, maxLength));
        currentChunk = line.substring(maxLength);
      }
    } else {
      currentChunk += (currentChunk ? "\n" : "") + line;
    }
  }

  if (currentChunk) {
    chunks.push(currentChunk);
  }

  return chunks;
}
