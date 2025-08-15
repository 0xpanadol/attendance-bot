/**
 * Attendance command implementation with optional pagination
 */

import { ChatInputCommandInteraction } from "discord.js";
import { getLowAttendancePlayers } from "../utils/database.js";
import { createAttendanceEmbed } from "../utils/embeds.js";
import { PaginationManager } from "../utils/pagination.js";

export async function handleAttendanceCommand(interaction: ChatInputCommandInteraction): Promise<void> {
  const threshold = interaction.options.getInteger("threshold") ?? 10;
  const days = interaction.options.getInteger("days") ?? 30;

  const attendanceData = await getLowAttendancePlayers(threshold, days);

  // If there are many players (>25), use pagination
  if (attendanceData.players.length > 25) {
    const formatPlayer = (player: any, index: number): string => {
      return `${index + 1}. **${player.name}**: ${player.attendance} attendance`;
    };

    await PaginationManager.createPaginatedResponse(
      attendanceData.players,
      formatPlayer,
      `🔍 Low Attendance Players (<${threshold})`,
      interaction,
      {
        itemsPerPage: 25,
        timeout: 300000, // 5 minutes
      }
    );
  } else {
    // Use the regular embed for smaller lists
    const embed = createAttendanceEmbed(attendanceData);
    await interaction.editReply({ embeds: [embed] });
  }
}
