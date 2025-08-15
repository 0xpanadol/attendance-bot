/**
 * Inactive players command implementation with pagination support
 */

import { ChatInputCommandInteraction, EmbedBuilder } from 'discord.js';
import { getInactivePlayers } from '../utils/database.js';
import { PaginationManager } from '../utils/pagination.js';
import { formatDateForDisplay, daysSince } from '../utils/date.js';

export async function handleInactiveCommand(interaction: ChatInputCommandInteraction): Promise<void> {
  const days = interaction.options.getInteger("days") ?? 7;
  const period = interaction.options.getInteger("period") ?? 30;

  const inactiveData = await getInactivePlayers(days, period);

  if (inactiveData.players.length === 0) {
    const embed = new EmbedBuilder()
      .setTitle("✅ No Inactive Players")
      .setDescription(`🎉 **All players have battled within the last ${days} days!**`)
      .setColor(0x51cf66)
      .setTimestamp()
      .addFields(
        { name: "📅 Date Range", value: `${inactiveData.startDate} to ${inactiveData.endDate}`, inline: true },
        { name: "👥 Total Players", value: inactiveData.totalPlayers.toString(), inline: true },
        { name: "⏰ Inactive Threshold", value: `${days} days`, inline: true }
      );

    await interaction.editReply({ embeds: [embed] });
    return;
  }

  // Format function for pagination
  const formatPlayer = (player: any, index: number): string => {
    const lastBattleDate = player.lastBattle ? formatDateForDisplay(player.lastBattle) : "Never";
    const daysSinceLastBattle = daysSince(player.lastBattle);
    return `${index + 1}. **${player.name}** - Last battle: ${lastBattleDate} (${daysSinceLastBattle} days ago)`;
  };

  // Use pagination for the results
  await PaginationManager.createPaginatedResponse(
    inactiveData.players,
    formatPlayer,
    `⏰ Inactive Players (${days}+ days)`,
    interaction,
    {
      itemsPerPage: 20,
      timeout: 300000 // 5 minutes
    }
  );
}
