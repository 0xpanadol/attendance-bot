/**
 * Roles command implementation
 */

import { ChatInputCommandInteraction, EmbedBuilder } from 'discord.js';
import { getRoleAnalysis } from '../utils/database.js';

export async function handleRolesCommand(interaction: ChatInputCommandInteraction): Promise<void> {
  const days = interaction.options.getInteger("days") ?? 30;

  const roleData = await getRoleAnalysis(days);

  const embed = new EmbedBuilder()
    .setTitle("🎭 Guild Role Distribution")
    .setColor(0x9b59b6)
    .setTimestamp()
    .addFields({ name: "📅 Date Range", value: `${roleData.startDate} to ${roleData.endDate}`, inline: false });

  // Role distribution
  const roleDistribution = roleData.roleStats
    .map((stat) => `**${stat.role}**: ${stat.total} battles (${stat.percentage.toFixed(1)}%)`)
    .join("\n");

  embed.addFields({
    name: "📊 Role Distribution",
    value: roleDistribution,
    inline: false,
  });

  // Top players by role (first 3 roles)
  for (let i = 0; i < 3; i++) {
    const roleInfo = roleData.topPlayersByRole[i];
    if (roleInfo.players.length > 0) {
      const topPlayers = roleInfo.players
        .slice(0, 3)
        .map((p) => `• **${p.name}**: ${p.roles?.[i] || 0} battles`)
        .join("\n");

      embed.addFields({
        name: `🏆 Top ${roleInfo.role} Players`,
        value: topPlayers || "No data",
        inline: true,
      });
    }
  }

  await interaction.editReply({ embeds: [embed] });
}
