/**
 * Discord embed creation utilities
 */

import { EmbedBuilder, GuildMember } from "discord.js";
import { Player, AttendanceData, PlayerLookupData, TopPlayersData, GuildStatsData, PingData } from "../types/index.js";
import {
  formatNumber,
  formatFameRatio,
  getMetricDisplayName,
  getMetricDisplayValue,
  splitTextIntoChunks,
} from "./discord.js";

/**
 * Create Discord embed for attendance report
 */
export function createAttendanceEmbed(data: AttendanceData): EmbedBuilder {
  const { players, totalPlayers, startDate, endDate, threshold } = data;

  const embed = new EmbedBuilder()
    .setTitle("🔍 Guild Attendance Report")
    .setColor(players.length > 0 ? 0xff6b6b : 0x51cf66)
    .setTimestamp()
    .addFields(
      { name: "📅 Date Range", value: `${startDate} to ${endDate}`, inline: true },
      { name: "👥 Total Players", value: totalPlayers.toString(), inline: true },
      { name: `⚠️ Low Attendance (<${threshold})`, value: players.length.toString(), inline: true }
    );

  if (players.length === 0) {
    embed.setDescription(`🎉 **All players have good attendance (≥${threshold})!**`);
  } else {
    // Use compact format for better space utilization
    const playerList = players
      .slice(0, 25) // Limit to first 25 for main embed
      .map((player, index) => `${index + 1}. **${player.name}**: ${player.attendance} att`)
      .join("\n");

    embed.addFields({
      name: "📋 Players with Low Attendance",
      value: playerList,
      inline: false,
    });

    // Add note if there are more players
    if (players.length > 25) {
      embed.addFields({
        name: "📄 Note",
        value: `Showing first 25 of ${players.length} players. Use \`/inactive\` for detailed analysis.`,
        inline: false,
      });
    }
  }

  return embed;
}

/**
 * Create Discord embed for player lookup
 */
export function createPlayerEmbed(data: PlayerLookupData): EmbedBuilder {
  const { player, startDate, endDate } = data;

  if (!player) {
    return new EmbedBuilder()
      .setTitle("❌ Player Not Found")
      .setDescription("No player found with that name. Please check the spelling and try again.")
      .setColor(0xff0000)
      .setTimestamp();
  }

  const embed = new EmbedBuilder()
    .setTitle(`👤 Player Stats: ${player.name}`)
    .setColor(0x4a90e2)
    .setTimestamp()
    .addFields(
      { name: "📅 Date Range", value: `${startDate} to ${endDate}`, inline: false },
      { name: "📊 Attendance", value: player.attendance.toString(), inline: true },
      { name: "⚔️ Kills", value: player.kills.toString(), inline: true },
      { name: "💀 Deaths", value: player.deaths.toString(), inline: true },
      { name: "🏆 Kill Fame", value: formatNumber(player.killFame), inline: true },
      { name: "💔 Death Fame", value: formatNumber(player.deathFame), inline: true },
      { name: "📈 Fame Ratio", value: formatFameRatio(player.fameRatio), inline: true },
      { name: "🌟 Total Fame", value: formatNumber(player.totalFame), inline: true },
      { name: "🛡️ GvG Kills", value: player.gvgKills.toString(), inline: true },
      { name: "⚰️ GvG Deaths", value: player.gvgDeaths.toString(), inline: true }
    );

  return embed;
}

/**
 * Create Discord embed for top players
 */
export function createTopPlayersEmbed(data: TopPlayersData): EmbedBuilder {
  const { players, startDate, endDate, metric } = data;

  const metricName = getMetricDisplayName(metric);

  const embed = new EmbedBuilder()
    .setTitle(`🏆 Top Players by ${metricName}`)
    .setColor(0xffd700)
    .setTimestamp()
    .addFields(
      { name: "📅 Date Range", value: `${startDate} to ${endDate}`, inline: true },
      { name: "📊 Metric", value: metricName, inline: true },
      { name: "👥 Players Shown", value: players.length.toString(), inline: true }
    );

  const playerList = players.map((player, index) => {
    const value = (player[metric as keyof Player] as number) ?? 0;
    const displayValue = getMetricDisplayValue(value, metric);
    return `${index + 1}. **${player.name}**: ${displayValue}`;
  });

  // Split into chunks if too long
  const chunks = splitTextIntoChunks(playerList.join("\n"));

  chunks.forEach((chunk, index) => {
    embed.addFields({
      name: index === 0 ? `🥇 Top ${metricName} Players` : `🥇 Top Players (continued ${index + 1})`,
      value: chunk,
      inline: false,
    });
  });

  return embed;
}

/**
 * Create Discord embed for guild statistics
 */
export function createGuildStatsEmbed(data: GuildStatsData): EmbedBuilder {
  const { stats, startDate, endDate } = data;

  const embed = new EmbedBuilder()
    .setTitle("📊 Guild Statistics")
    .setColor(0x9b59b6)
    .setTimestamp()
    .addFields(
      { name: "📅 Date Range", value: `${startDate} to ${endDate}`, inline: false },
      { name: "👥 Total Players", value: stats.totalPlayers.toString(), inline: true },
      { name: "📊 Average Attendance", value: stats.averageAttendance.toString(), inline: true },
      { name: "📈 Average Fame Ratio", value: stats.averageFameRatio.toString(), inline: true },
      { name: "⚔️ Total Kills", value: formatNumber(stats.totalKills), inline: true },
      { name: "💀 Total Deaths", value: formatNumber(stats.totalDeaths), inline: true },
      { name: "🏆 Total Kill Fame", value: formatNumber(stats.totalKillFame), inline: true },
      { name: "💔 Total Death Fame", value: formatNumber(stats.totalDeathFame), inline: true },
      { name: "🌟 Total Fame", value: formatNumber(stats.totalFame), inline: true },
      { name: "✅ Good Attendance", value: `${stats.playersWithGoodAttendance} players`, inline: true },
      { name: "⚠️ Low Attendance", value: `${stats.playersWithLowAttendance} players`, inline: true },
      {
        name: "🥇 Top Attendance",
        value: `${stats.topAttendancePlayer.name} (${stats.topAttendancePlayer.attendance})`,
        inline: true,
      },
      {
        name: "🏆 Top Kill Fame",
        value: `${stats.topKillFamePlayer.name} (${formatNumber(stats.topKillFamePlayer.killFame)})`,
        inline: true,
      }
    );

  return embed;
}

/**
 * Create Discord embed for ping command results
 */
export function createPingEmbed(data: PingData): EmbedBuilder {
  const { players, foundMembers, totalPlayers, startDate, endDate, threshold } = data;

  const embed = new EmbedBuilder()
    .setTitle("📢 Low Attendance Notification Report")
    .setColor(players.length > 0 ? 0xff6b6b : 0x51cf66)
    .setTimestamp()
    .addFields(
      { name: "📅 Date Range", value: `${startDate} to ${endDate}`, inline: true },
      { name: "👥 Total Players", value: totalPlayers.toString(), inline: true },
      { name: `⚠️ Low Attendance (<${threshold})`, value: players.length.toString(), inline: true }
    );

  if (players.length === 0) {
    embed.setDescription(`🎉 **All players have good attendance (≥${threshold})!**`);
  } else {
    const pingedUsers: string[] = [];
    const notFoundUsers: string[] = [];

    for (const player of players) {
      const member = foundMembers.get(player.name);
      if (member) {
        pingedUsers.push(`<@${member.user.id}> (${player.name}: ${player.attendance ?? 0})`);
      } else {
        notFoundUsers.push(`• **${player.name}**: ${player.attendance ?? 0} attendance`);
      }
    }

    if (pingedUsers.length > 0) {
      const chunks = splitTextIntoChunks(pingedUsers.join("\n"));
      chunks.forEach((chunk, index) => {
        embed.addFields({
          name: index === 0 ? "📢 Pinged Users" : `📢 Pinged Users (continued ${index + 1})`,
          value: chunk,
          inline: false,
        });
      });
    }

    if (notFoundUsers.length > 0) {
      const chunks = splitTextIntoChunks(notFoundUsers.join("\n"));
      chunks.forEach((chunk, index) => {
        embed.addFields({
          name: index === 0 ? "❓ Users Not Found in Discord" : `❓ Users Not Found (continued ${index + 1})`,
          value: chunk,
          inline: false,
        });
      });
    }

    embed.addFields({
      name: "📊 Summary",
      value: `• **Successfully Pinged**: ${pingedUsers.length} users\n• **Not Found in Discord**: ${notFoundUsers.length} users\n• **Total Low Attendance**: ${players.length} players`,
      inline: false,
    });

    if (foundMembers.size === 0) {
      embed.addFields({
        name: "⚠️ No Users Found",
        value:
          "Could not find any Discord users matching the Albion player names. This might be due to:\n• Different usernames between Albion and Discord\n• Users not in this server\n• Bot permission limitations",
        inline: false,
      });
    }
  }

  return embed;
}

/**
 * Create Discord embed for help command
 */
export function createHelpEmbed(): EmbedBuilder {
  const embed = new EmbedBuilder()
    .setTitle("🤖 Bot Commands Help")
    .setColor(0x3498db)
    .setTimestamp()
    .setDescription("Here are all available commands for the Albion Online Guild Attendance Bot:")
    .addFields(
      {
        name: "📊 /attendance",
        value:
          "• **Description**: Check guild attendance and show players with low attendance\n• **Options**:\n  - `threshold` (optional): Attendance threshold (default: 10)\n  - `days` (optional): Number of days to check (default: 30)",
        inline: false,
      },
      {
        name: "👤 /player",
        value:
          "• **Description**: Get detailed stats for a specific player\n• **Options**:\n  - `name` (required): Player name to lookup\n  - `days` (optional): Number of days to check (default: 30)",
        inline: false,
      },
      {
        name: "🏆 /topplayers",
        value:
          "• **Description**: Show top performing players by various metrics\n• **Options**:\n  - `metric` (optional): Metric to sort by (attendance, killFame, totalFame, fameRatio, kills)\n  - `count` (optional): Number of players to show (default: 10)\n  - `days` (optional): Number of days to check (default: 30)",
        inline: false,
      },
      {
        name: "📊 /guildstats",
        value:
          "• **Description**: Show overall guild statistics and performance metrics\n• **Options**:\n  - `days` (optional): Number of days to check (default: 30)",
        inline: false,
      },
      /*
      {
        name: "📢 /notify",
        value:
          "• **Description**: Notify Discord users with low attendance in Albion Online\n• **Options**:\n  - `threshold` (optional): Attendance threshold (default: 10)\n  - `days` (optional): Number of days to check (default: 30)",
        inline: false,
      },
      {
        name: "🧪 /testping",
        value:
          "• **Description**: Test ping functionality by pinging a specific user\n• **Options**:\n  - `username` (optional): Username to test ping (default: iRedux)",
        inline: false,
      },
      */
      {
        name: "⏰ /inactive",
        value:
          "• **Description**: Find players who haven't battled recently (with pagination support)\n• **Options**:\n  - `days` (optional): Days since last battle (default: 7)\n  - `period` (optional): Period to check attendance (default: 30)",
        inline: false,
      },
      {
        name: "🎭 /roles",
        value:
          "• **Description**: Show guild role distribution and analysis\n• **Options**:\n  - `days` (optional): Number of days to analyze (default: 30)",
        inline: false,
      },
      {
        name: "📊 /performance",
        value:
          "• **Description**: Show healing, damage, and performance statistics\n• **Options**:\n  - `metric` (optional): Performance metric (healing, damage, itempower, all)\n  - `count` (optional): Number of top players (default: 10)\n  - `days` (optional): Number of days to check (default: 30)",
        inline: false,
      },
      {
        name: "❓ /help",
        value: "• **Description**: Show this help message with all available commands",
        inline: false,
      }
    )
    .setFooter({ text: "Albion Online Guild Attendance Bot" });

  return embed;
}
