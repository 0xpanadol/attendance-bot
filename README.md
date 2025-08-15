# Albion Online Guild Attendance Checker

A Bun script and Discord bot that fetches guild attendance data from the Albion Online API and identifies players with low attendance over the past 30 days.

## Features

- 🔍 Automatically calculates date range (configurable from 1-90 days)
- 📊 Fetches attendance data from Albion Online API
- 🎯 Configurable attendance threshold filtering
- 📋 Multiple Discord slash commands with rich embed responses
- 👤 Individual player stat lookup
- 🏆 Top players ranking by various metrics
- 📊 Comprehensive guild statistics
- ❓ Built-in help system
- 🤖 Discord bot with advanced slash command support
- ⚡ Built with Bun for fast execution
- 🛡️ Includes comprehensive error handling

## Prerequisites

- [Bun](https://bun.sh/) installed on your system

## Installation

1. Clone or download this project
2. Navigate to the project directory
3. Install dependencies:
   ```bash
   bun install
   ```

## Usage

### Command Line Script

Run the script using any of these methods:

```bash
# Method 1: Direct execution
bun run attendance-checker.ts

# Method 2: Using npm script
bun run start

# Method 3: Using the check alias
bun run check

# Method 4: Make executable and run directly (Unix/Linux/macOS)
chmod +x attendance-checker.ts
./attendance-checker.ts
```

### Discord Bot

1. **Set up Discord Bot:**

   - Go to [Discord Developer Portal](https://discord.com/developers/applications)
   - Create a new application
   - Go to "Bot" section and create a bot
   - Copy the bot token
   - Go to "General Information" and copy the Application ID (Client ID)

2. **Configure Environment:**

   ```bash
   # Copy the example environment file
   cp .env.example .env

   # Edit .env and add your Discord bot credentials
   # DISCORD_TOKEN=your_bot_token_here
   # DISCORD_CLIENT_ID=your_client_id_here
   ```

3. **Invite Bot to Server:**

   - Go to "OAuth2" > "URL Generator" in Discord Developer Portal
   - Select "bot" and "applications.commands" scopes
   - Select "Send Messages" and "Use Slash Commands" permissions
   - Use the generated URL to invite the bot to your server

4. **Run the Discord Bot:**

   ```bash
   # Run the bot
   bun run bot

   # Or run with auto-restart on file changes (development)
   bun run bot:dev
   ```

5. **Use the Bot:**
   - In Discord, use any of the following slash commands:
   - `/attendance` - Check guild attendance with customizable threshold and date range
   - `/player <name>` - Get detailed stats for a specific player
   - `/topplayers` - Show top performing players by various metrics
   - `/guildstats` - Display comprehensive guild statistics
   - `/help` - Show all available commands and their usage

## Discord Bot Commands

### `/attendance [threshold] [days]`

Check guild attendance and show players below the specified threshold.

**Options:**

- `threshold` (optional): Attendance threshold (1-100, default: 10)
- `days` (optional): Number of days to check (1-90, default: 30)

**Example:** `/attendance threshold:15 days:14` - Show players with less than 15 attendance over the last 14 days

### `/player <name> [days]`

Get detailed statistics for a specific player.

**Options:**

- `name` (required): Player name to lookup (partial matches supported)
- `days` (optional): Number of days to check (1-90, default: 30)

**Example:** `/player name:PlayerName days:7` - Show PlayerName's stats for the last 7 days

### `/topplayers [metric] [count] [days]`

Show top performing players ranked by various metrics.

**Options:**

- `metric` (optional): Metric to sort by (attendance, killFame, totalFame, fameRatio, kills, default: attendance)
- `count` (optional): Number of players to show (1-25, default: 10)
- `days` (optional): Number of days to check (1-90, default: 30)

**Example:** `/topplayers metric:killFame count:5 days:30` - Show top 5 players by kill fame over 30 days

### `/guildstats [days]`

Display comprehensive guild statistics and performance metrics.

**Options:**

- `days` (optional): Number of days to check (1-90, default: 30)

**Example:** `/guildstats days:7` - Show guild stats for the last 7 days

### `/help`

Display help information for all available commands.

## Output

### Command Line Script

The script will display:

1. The API URL being called with date parameters
2. Total number of players fetched
3. Number of players with low attendance
4. List of players with attendance < 10, sorted by attendance (lowest first)

Example output:

```
🔍 Albion Online Guild Attendance Checker
==========================================
Fetching data from: https://albionbb.com/guilds/HNWzt1KSQMSQ855Q9rLvSA/attendance?start=2024-01-05&end=2024-02-04&minPlayers=30
Date range: 2024-01-05 to 2024-02-04
Successfully fetched data for 45 players

=== ATTENDANCE REPORT ===
Total players: 45
Players with attendance < 10: 3

📋 Players with low attendance:
================================
PlayerName1: 5 attendance
PlayerName2: 7 attendance
PlayerName3: 9 attendance
```

## API Details

- **Endpoint**: `https://albionbb.com/guilds/HNWzt1KSQMSQ855Q9rLvSA/attendance`
- **Parameters**:
  - `start`: Date 30 days ago (YYYY-MM-DD format)
  - `end`: Today's date (YYYY-MM-DD format)
  - `minPlayers`: Set to 30

## Error Handling

The script includes error handling for:

- Network request failures
- Invalid API responses
- JSON parsing errors
- Non-array API responses

## License

MIT
