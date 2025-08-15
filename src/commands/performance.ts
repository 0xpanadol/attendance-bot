/**
 * Performance command implementation
 */

import { ChatInputCommandInteraction, EmbedBuilder } from 'discord.js';
import { getPerformanceStats } from '../utils/database.js';
import { getMetricDisplayName, formatNumber } from '../utils/discord.js';

export async function handlePerformanceCommand(interaction: ChatInputCommandInteraction): Promise<void> {
  const metric = interaction.options.getString("metric") ?? "all";
  const count = interaction.options.getInteger("count") ?? 10;
  const days = interaction.options.getInteger("days") ?? 30;

  const performanceData = await getPerformanceStats(metric, count, days);

  const metricName = getMetricDisplayName(metric);

  const embed = new EmbedBuilder()
    .setTitle(`${metricName} Statistics`)
    .setColor(0xe74c3c)
    .setTimestamp()
    .addFields(
      {
        name: "📅 Date Range",
        value: `${performanceData.startDate} to ${performanceData.endDate}`,
        inline: true,
      },
      { name: "📊 Metric", value: metricName, inline: true },
      { name: "👥 Players Shown", value: performanceData.players.length.toString(), inline: true }
    );

  const playerList = performanceData.players
    .map((player, index) => {
      let statValue = "";
      switch (metric) {
        case "healing":
          statValue = `${formatNumber(player.heal || 0)} healing`;
          break;
        case "damage":
          statValue = `${formatNumber(player.damage || 0)} damage`;
          break;
        case "itempower":
          statValue = `${player.avgIp || 0} avg IP`;
          break;
        default:
          statValue = `H:${formatNumber(player.heal || 0)} D:${formatNumber(player.damage || 0)} IP:${
            player.avgIp || 0
          }`;
      }
      return `${index + 1}. **${player.name}**: ${statValue}`;
    })
    .join("\n");

  embed.addFields({
    name: `🏆 Top ${count} Players`,
    value: playerList || "No data available",
    inline: false,
  });

  await interaction.editReply({ embeds: [embed] });
}
