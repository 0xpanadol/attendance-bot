/**
 * Bot configuration and setup
 */

import { config } from "dotenv";
import { Client, GatewayIntentBits, SlashCommandBuilder, REST, Routes } from "discord.js";

// Load environment variables from .env file
config();

// Environment variables
const TOKEN = process.env.DISCORD_TOKEN;
const CLIENT_ID = process.env.DISCORD_CLIENT_ID;
const GUILD_ID = process.env.DISCORD_GUILD_ID; // Optional: for faster guild-specific command updates

if (!TOKEN || !CLIENT_ID) {
  console.error("❌ Missing required environment variables: DISCORD_TOKEN and DISCORD_CLIENT_ID");
  process.exit(1);
}

// TypeScript assertion - we know these are strings after the check above
export const DISCORD_TOKEN = TOKEN as string;
export const DISCORD_CLIENT_ID = CLIENT_ID as string;
export const DISCORD_GUILD_ID = GUILD_ID;
export const TARGET_GUILD_NAME = process.env.TARGET_GUILD_NAME || "Militant";

// Create Discord client
export const client = new Client({
  intents: [GatewayIntentBits.Guilds],
});

// Slash command definitions
export const commands = [
  new SlashCommandBuilder()
    .setName("attendance")
    .setDescription("Check guild attendance and show players with low attendance")
    .addIntegerOption((option) =>
      option
        .setName("threshold")
        .setDescription("Attendance threshold (default: 10)")
        .setMinValue(1)
        .setMaxValue(100)
        .setRequired(false)
    )
    .addIntegerOption((option) =>
      option
        .setName("days")
        .setDescription("Number of days to check (default: 30)")
        .setMinValue(1)
        .setMaxValue(90)
        .setRequired(false)
    ),

  new SlashCommandBuilder()
    .setName("player")
    .setDescription("Get detailed stats for a specific player")
    .addStringOption((option) => option.setName("name").setDescription("Player name to lookup").setRequired(true))
    .addIntegerOption((option) =>
      option
        .setName("days")
        .setDescription("Number of days to check (default: 30)")
        .setMinValue(1)
        .setMaxValue(90)
        .setRequired(false)
    ),

  new SlashCommandBuilder()
    .setName("topplayers")
    .setDescription("Show top performing players by attendance or other metrics")
    .addStringOption((option) =>
      option
        .setName("metric")
        .setDescription("Metric to sort by")
        .setRequired(false)
        .addChoices(
          { name: "Attendance", value: "attendance" },
          { name: "Kill Fame", value: "killFame" },
          { name: "Total Fame", value: "totalFame" },
          { name: "Fame Ratio", value: "fameRatio" },
          { name: "Kills", value: "kills" }
        )
    )
    .addIntegerOption((option) =>
      option
        .setName("count")
        .setDescription("Number of top players to show (default: 10)")
        .setMinValue(1)
        .setMaxValue(25)
        .setRequired(false)
    )
    .addIntegerOption((option) =>
      option
        .setName("days")
        .setDescription("Number of days to check (default: 30)")
        .setMinValue(1)
        .setMaxValue(90)
        .setRequired(false)
    ),

  new SlashCommandBuilder()
    .setName("guildstats")
    .setDescription("Show overall guild statistics and performance metrics")
    .addIntegerOption((option) =>
      option
        .setName("days")
        .setDescription("Number of days to check (default: 30)")
        .setMinValue(1)
        .setMaxValue(90)
        .setRequired(false)
    ),

  /*
  new SlashCommandBuilder()
    .setName("notify")
    .setDescription("Notify Discord users with low attendance in Albion Online")
    .addIntegerOption((option) =>
      option
        .setName("threshold")
        .setDescription("Attendance threshold (default: 10)")
        .setMinValue(1)
        .setMaxValue(100)
        .setRequired(false)
    )
    .addIntegerOption((option) =>
      option
        .setName("days")
        .setDescription("Number of days to check (default: 30)")
        .setMinValue(1)
        .setMaxValue(90)
        .setRequired(false)
    ),

  new SlashCommandBuilder()
    .setName("testping")
    .setDescription("Test ping functionality by pinging a specific user")
    .addStringOption((option) =>
      option.setName("username").setDescription("Username to test ping (default: iRedux)").setRequired(false)
    ),
  */

  new SlashCommandBuilder()
    .setName("inactive")
    .setDescription("Find players who haven't battled recently (with pagination support)")
    .addIntegerOption((option) =>
      option
        .setName("days")
        .setDescription("Days since last battle (default: 7)")
        .setMinValue(1)
        .setMaxValue(30)
        .setRequired(false)
    )
    .addIntegerOption((option) =>
      option
        .setName("period")
        .setDescription("Period to check attendance (default: 30)")
        .setMinValue(1)
        .setMaxValue(90)
        .setRequired(false)
    ),

  new SlashCommandBuilder()
    .setName("roles")
    .setDescription("Show guild role distribution and analysis")
    .addIntegerOption((option) =>
      option
        .setName("days")
        .setDescription("Number of days to analyze (default: 30)")
        .setMinValue(1)
        .setMaxValue(90)
        .setRequired(false)
    ),

  new SlashCommandBuilder()
    .setName("performance")
    .setDescription("Show healing, damage, and performance statistics")
    .addStringOption((option) =>
      option
        .setName("metric")
        .setDescription("Performance metric to show")
        .setRequired(false)
        .addChoices(
          { name: "Healing", value: "healing" },
          { name: "Damage", value: "damage" },
          { name: "Item Power", value: "itempower" },
          { name: "All Metrics", value: "all" }
        )
    )
    .addIntegerOption((option) =>
      option
        .setName("count")
        .setDescription("Number of top players to show (default: 10)")
        .setMinValue(1)
        .setMaxValue(25)
        .setRequired(false)
    )
    .addIntegerOption((option) =>
      option
        .setName("days")
        .setDescription("Number of days to check (default: 30)")
        .setMinValue(1)
        .setMaxValue(90)
        .setRequired(false)
    ),

  new SlashCommandBuilder().setName("help").setDescription("Show all available commands and their usage"),
];

// Register slash commands
const rest = new REST().setToken(DISCORD_TOKEN);

export async function deployCommands() {
  try {
    console.log("🔄 Started refreshing application (/) commands.");
    console.log(
      `📝 Registering ${commands.length} commands:`,
      commands.map((cmd) => cmd.name)
    );

    if (DISCORD_GUILD_ID) {
      // Use guild-specific commands for faster updates (immediate)
      console.log(`🎯 Deploying to guild: ${DISCORD_GUILD_ID}`);
      await rest.put(Routes.applicationGuildCommands(DISCORD_CLIENT_ID, DISCORD_GUILD_ID), { body: commands });
      console.log("✅ Successfully reloaded guild-specific (/) commands.");
    } else {
      // Use global commands (takes up to 1 hour to propagate)
      console.log("🌍 Deploying globally (may take up to 1 hour to appear)");
      await rest.put(Routes.applicationCommands(DISCORD_CLIENT_ID), { body: commands });
      console.log("✅ Successfully reloaded global application (/) commands.");
    }
  } catch (error) {
    console.error("❌ Error deploying commands:", error);
  }
}
