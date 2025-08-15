/**
 * Notify command implementation
 */

import { ChatInputCommandInteraction, EmbedBuilder } from 'discord.js';
import { getLowAttendancePlayers } from '../utils/database.js';
import { findDiscordMembers } from '../utils/discord.js';
import { createPingEmbed } from '../utils/embeds.js';

export async function handleNotifyCommand(interaction: ChatInputCommandInteraction): Promise<void> {
  const threshold = interaction.options.getInteger("threshold") ?? 10;
  const days = interaction.options.getInteger("days") ?? 30;

  console.log("Debug - Notify command info:", {
    guildId: interaction.guild?.id,
    guildName: interaction.guild?.name,
    inGuild: !!interaction.guild,
    threshold,
    days,
  });

  try {
    // Get low attendance players
    const attendanceData = await getLowAttendancePlayers(threshold, days);

    if (attendanceData.players.length === 0) {
      const embed = new EmbedBuilder()
        .setTitle("📢 Notify Command")
        .setDescription(`🎉 **All players have good attendance (≥${threshold})!**\nNo users to ping.`)
        .setColor(0x51cf66)
        .setTimestamp()
        .addFields(
          {
            name: "📅 Date Range",
            value: `${attendanceData.startDate} to ${attendanceData.endDate}`,
            inline: true,
          },
          { name: "👥 Total Players", value: attendanceData.totalPlayers.toString(), inline: true },
          { name: `⚠️ Low Attendance (<${threshold})`, value: "0", inline: true }
        );

      await interaction.editReply({ embeds: [embed] });
      return;
    }

    // Find Discord members for the low attendance players
    const playerNames = attendanceData.players.map((p) => p.name);

    if (!interaction.guild) {
      // Demo mode - show what would be pinged without actual guild access
      const embed = new EmbedBuilder()
        .setTitle("📢 Notify Command - Demo Mode")
        .setDescription(`🔧 **No guild access** - Showing what would be notified`)
        .setColor(0xff9500)
        .setTimestamp()
        .addFields(
          {
            name: "📅 Date Range",
            value: `${attendanceData.startDate} to ${attendanceData.endDate}`,
            inline: true,
          },
          { name: "👥 Total Players", value: attendanceData.totalPlayers.toString(), inline: true },
          {
            name: `⚠️ Low Attendance (<${threshold})`,
            value: attendanceData.players.length.toString(),
            inline: true,
          }
        );

      // Show list of players that would be pinged
      const playerList = attendanceData.players
        .slice(0, 20) // Limit for demo
        .map((player, index) => `${index + 1}. **${player.name}**: ${player.attendance} attendance`)
        .join("\n");

      embed.addFields({
        name: "👥 Players That Would Be Notified",
        value:
          playerList +
          (attendanceData.players.length > 20 ? `\n... and ${attendanceData.players.length - 20} more` : ""),
        inline: false,
      });

      embed.addFields({
        name: "💡 Note",
        value:
          "Use this command in a server channel to actually ping users. This demo shows who would be notified.",
        inline: false,
      });

      await interaction.editReply({ embeds: [embed] });
      return;
    }

    // Guild access available - proceed with actual member search and pinging
    const foundMembers = await findDiscordMembers(playerNames, interaction.guild);

    // Create embed with ping results
    const embed = createPingEmbed({
      players: attendanceData.players,
      foundMembers,
      totalPlayers: attendanceData.totalPlayers,
      startDate: attendanceData.startDate,
      endDate: attendanceData.endDate,
      threshold,
    });

    await interaction.editReply({ embeds: [embed] });
  } catch (error: any) {
    console.error("Error in notify command:", error);
    const errorEmbed = new EmbedBuilder()
      .setTitle("❌ Notify Command Error")
      .setDescription("An error occurred while fetching attendance data or searching for users.")
      .setColor(0xff0000)
      .setTimestamp()
      .addFields({
        name: "🔧 Technical Details",
        value: `Error: ${error.message}`,
        inline: false,
      });

    await interaction.editReply({ embeds: [errorEmbed] });
  }
}
