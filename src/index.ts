#!/usr/bin/env bun

/**
 * Discord Bot for Albion Online Guild Attendance Checking
 * Refactored modular version with pagination support
 */

import { EmbedBuilder, ButtonInteraction } from "discord.js";
import { client, deployCommands } from "./config/bot.js";
import { PaginationManager } from "./utils/pagination.js";
import {
  handleAttendanceCommand,
  handlePlayerCommand,
  handleTopPlayersCommand,
  handleGuildStatsCommand,
  // handleNotifyCommand,
  // handleTestPingCommand,
  handleInactiveCommand,
  handleRolesCommand,
  handlePerformanceCommand,
  handleHelpCommand,
} from "./commands/index.js";

// Bot event handlers
client.once("ready", () => {
  console.log(`✅ Bot is ready! Logged in as ${client.user?.tag}`);

  // Clean up expired pagination sessions periodically
  setInterval(() => {
    PaginationManager.cleanupExpiredSessions();
  }, 60000); // Every minute
});

client.on("interactionCreate", async (interaction) => {
  // Handle button interactions for pagination
  if (interaction.isButton()) {
    await PaginationManager.handleButtonInteraction(interaction as ButtonInteraction);
    return;
  }

  if (!interaction.isChatInputCommand()) return;

  const commandName = interaction.commandName;
  await interaction.deferReply();

  try {
    switch (commandName) {
      case "attendance":
        await handleAttendanceCommand(interaction);
        break;

      case "player":
        await handlePlayerCommand(interaction);
        break;

      case "topplayers":
        await handleTopPlayersCommand(interaction);
        break;

      case "guildstats":
        await handleGuildStatsCommand(interaction);
        break;

      // case "notify":
      //   await handleNotifyCommand(interaction);
      //   break;

      // case "testping":
      //   await handleTestPingCommand(interaction);
      //   break;

      case "inactive":
        await handleInactiveCommand(interaction);
        break;

      case "roles":
        await handleRolesCommand(interaction);
        break;

      case "performance":
        await handlePerformanceCommand(interaction);
        break;

      case "help":
        await handleHelpCommand(interaction);
        break;

      default:
        await interaction.editReply({ content: "Unknown command!" });
    }
  } catch (error: any) {
    console.error(`❌ Error executing ${commandName} command:`, error);

    const errorEmbed = new EmbedBuilder()
      .setTitle("❌ Error")
      .setDescription(`Failed to execute ${commandName} command. Please try again later.`)
      .setColor(0xff0000)
      .setTimestamp();

    try {
      await interaction.editReply({ embeds: [errorEmbed] });
    } catch (replyError) {
      console.error("❌ Error sending error message:", replyError);
    }
  }
});

// Start the bot
async function main() {
  try {
    await deployCommands();
    await client.login(process.env.DISCORD_TOKEN);

    console.log("🚀 Bot started successfully!");
    console.log(`📊 Active pagination sessions: ${PaginationManager.getActiveSessionCount()}`);
  } catch (error) {
    console.error("❌ Failed to start bot:", error);
    process.exit(1);
  }
}

// Start the bot immediately (works for both Node.js and Bun)
main().catch((error) => {
  console.error("❌ Unhandled error in main:", error);
  process.exit(1);
});
