/**
 * Test ping command implementation
 */

import { ChatInputCommandInteraction, EmbedBuilder } from 'discord.js';
import { findDiscordMembers } from '../utils/discord.js';

export async function handleTestPingCommand(interaction: ChatInputCommandInteraction): Promise<void> {
  const username = interaction.options.getString("username") ?? "iRedux";

  console.log("Debug - Interaction info:", {
    guildId: interaction.guild?.id,
    guildName: interaction.guild?.name,
    inGuild: !!interaction.guild,
    channelType: interaction.channel?.type,
    userId: interaction.user.id,
    userName: interaction.user.username,
  });

  // Create a test embed that works regardless of guild access
  const embed = new EmbedBuilder().setTitle("🧪 Ping Test").setColor(0x00ff00).setTimestamp();

  if (!interaction.guild) {
    // Show a demo of how pings would work
    embed.setDescription(
      `🔧 **Demo Mode** (No guild access)\nThis is how a ping would look: <@${interaction.user.id}> (you!)`
    );
    embed.addFields(
      {
        name: "📊 Test Results",
        value: `• **Target Username**: ${username}\n• **Your Username**: ${interaction.user.username}\n• **Your ID**: ${interaction.user.id}`,
        inline: false,
      },
      {
        name: "💡 Note",
        value:
          "The bot needs to be used in a server channel (not DMs) to search for other users. This demo shows you how the ping format works.",
        inline: false,
      }
    );

    await interaction.editReply({ embeds: [embed] });
    return;
  }

  try {
    // Find the Discord member
    const foundMembers = await findDiscordMembers([username], interaction.guild);
    const member = foundMembers.get(username);

    if (member) {
      embed.setDescription(`✅ **Test successful!**\nFound and pinging: <@${member.user.id}> (${username})`);
      embed.addFields({
        name: "📊 Match Details",
        value: `• **Discord Username**: ${member.user.username}\n• **Display Name**: ${member.displayName}\n• **User ID**: ${member.user.id}`,
        inline: false,
      });
    } else {
      embed.setDescription(`❌ **Test failed!**\nCould not find Discord user matching: **${username}**`);
      embed.addFields({
        name: "💡 Troubleshooting",
        value:
          "• Check if the username is spelled correctly\n• User might not be in this server\n• Try using their exact Discord username or display name\n• The bot may need additional permissions to search members",
        inline: false,
      });
    }

    await interaction.editReply({ embeds: [embed] });
  } catch (error: any) {
    console.error("Error in testping command:", error);
    embed.setDescription(`⚠️ **Search Error**\nCould not search for user: ${username}`);
    embed.addFields({
      name: "🔧 Technical Details",
      value: `Error: ${error.message}`,
      inline: false,
    });

    await interaction.editReply({ embeds: [embed] });
  }
}
