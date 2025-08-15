/**
 * Player command implementation
 */

import { ChatInputCommandInteraction } from 'discord.js';
import { getPlayerData } from '../utils/database.js';
import { createPlayerEmbed } from '../utils/embeds.js';

export async function handlePlayerCommand(interaction: ChatInputCommandInteraction): Promise<void> {
  const playerName = interaction.options.getString("name", true);
  const days = interaction.options.getInteger("days") ?? 30;

  const playerData = await getPlayerData(playerName, days);
  const embed = createPlayerEmbed(playerData);

  await interaction.editReply({ embeds: [embed] });
}
