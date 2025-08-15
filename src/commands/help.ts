/**
 * Help command implementation
 */

import { ChatInputCommandInteraction } from 'discord.js';
import { createHelpEmbed } from '../utils/embeds.js';

export async function handleHelpCommand(interaction: ChatInputCommandInteraction): Promise<void> {
  const embed = createHelpEmbed();
  await interaction.editReply({ embeds: [embed] });
}
