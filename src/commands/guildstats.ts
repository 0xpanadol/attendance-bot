/**
 * Guild stats command implementation
 */

import { ChatInputCommandInteraction } from 'discord.js';
import { getGuildStats } from '../utils/database.js';
import { createGuildStatsEmbed } from '../utils/embeds.js';

export async function handleGuildStatsCommand(interaction: ChatInputCommandInteraction): Promise<void> {
  const days = interaction.options.getInteger("days") ?? 30;

  const guildStatsData = await getGuildStats(days);
  const embed = createGuildStatsEmbed(guildStatsData);

  await interaction.editReply({ embeds: [embed] });
}
