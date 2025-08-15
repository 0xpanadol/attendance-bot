/**
 * Top players command implementation with optional pagination
 */

import { ChatInputCommandInteraction } from "discord.js";
import { getTopPlayers } from "../utils/database.js";
import { createTopPlayersEmbed } from "../utils/embeds.js";
import { PaginationManager } from "../utils/pagination.js";
import { getMetricDisplayValue, getMetricDisplayName } from "../utils/discord.js";

export async function handleTopPlayersCommand(interaction: ChatInputCommandInteraction): Promise<void> {
  const metric = interaction.options.getString("metric") ?? "attendance";
  const count = interaction.options.getInteger("count") ?? 10;
  const days = interaction.options.getInteger("days") ?? 30;

  const topPlayersData = await getTopPlayers(metric, count, days);

  // If requesting more than 20 players, use pagination
  if (count > 20) {
    const formatPlayer = (player: any, index: number): string => {
      const value = (player[metric as keyof typeof player] as number) ?? 0;
      const displayValue = getMetricDisplayValue(value, metric);
      return `${index + 1}. **${player.name}**: ${displayValue}`;
    };

    const metricName = getMetricDisplayName(metric);

    await PaginationManager.createPaginatedResponse(
      topPlayersData.players,
      formatPlayer,
      `🏆 Top Players by ${metricName}`,
      interaction,
      {
        itemsPerPage: 20,
        timeout: 300000, // 5 minutes
      }
    );
  } else {
    // Use the regular embed for smaller lists
    const embed = createTopPlayersEmbed(topPlayersData);
    await interaction.editReply({ embeds: [embed] });
  }
}
