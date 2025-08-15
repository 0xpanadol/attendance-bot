/**
 * Comprehensive pagination system for Discord bot
 * Handles interactive button navigation, state management, and embed creation
 */

import {
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ComponentType,
  ButtonInteraction,
  ChatInputCommandInteraction,
  InteractionResponse,
  Message,
} from "discord.js";
import {
  PaginationOptions,
  PaginationData,
  PaginationResult,
  PaginationSession,
  ButtonInteractionData,
} from "../types/discord.js";

export class PaginationManager {
  private static sessions = new Map<string, PaginationSession>();
  private static readonly DEFAULT_TIMEOUT = 300000; // 5 minutes
  private static readonly ITEMS_PER_PAGE = 20;

  /**
   * Create a paginated response with interactive buttons
   */
  static async createPaginatedResponse<T = any>(
    items: T[],
    formatFunction: (item: T, index: number) => string,
    title: string,
    interaction: ChatInputCommandInteraction,
    options: PaginationOptions = {}
  ): Promise<void> {
    const itemsPerPage = options.itemsPerPage || this.ITEMS_PER_PAGE;
    const totalPages = Math.ceil(items.length / itemsPerPage);

    if (totalPages === 0) {
      const embed = new EmbedBuilder()
        .setTitle(title)
        .setDescription("No items to display.")
        .setColor(0x95a5a6)
        .setTimestamp();

      await interaction.editReply({ embeds: [embed] });
      return;
    }

    const sessionId = this.generateSessionId();
    const paginationData: PaginationData<T> = {
      items,
      currentPage: 1,
      totalPages,
      itemsPerPage,
    };

    const session: PaginationSession = {
      sessionId,
      userId: interaction.user.id,
      commandName: interaction.commandName,
      data: paginationData,
      formatFunction,
      title,
      color: 0x3498db,
      createdAt: new Date(),
    };

    this.sessions.set(sessionId, session);

    const result = this.createPageEmbed(session, 1);

    await interaction.editReply({
      embeds: [result.embed],
      components: result.components,
    });

    // Set up timeout to clean up session
    setTimeout(() => {
      this.sessions.delete(sessionId);
    }, options.timeout || this.DEFAULT_TIMEOUT);
  }

  /**
   * Handle button interactions for pagination
   */
  static async handleButtonInteraction(interaction: ButtonInteraction): Promise<void> {
    if (!interaction.customId.startsWith("pagination_")) {
      return;
    }

    const buttonData = this.parseButtonId(interaction.customId);
    if (!buttonData) {
      await interaction.reply({ content: "Invalid pagination button.", ephemeral: true });
      return;
    }

    const session = this.sessions.get(buttonData.sessionId);
    if (!session) {
      await interaction.reply({ content: "This pagination session has expired.", ephemeral: true });
      return;
    }

    // Check if the user is authorized to use this pagination
    if (session.userId !== interaction.user.id) {
      await interaction.reply({ content: "You cannot control this pagination.", ephemeral: true });
      return;
    }

    let newPage = session.data.currentPage;

    switch (buttonData.action) {
      case "prev":
        newPage = Math.max(1, session.data.currentPage - 1);
        break;
      case "next":
        newPage = Math.min(session.data.totalPages, session.data.currentPage + 1);
        break;
      case "first":
        newPage = 1;
        break;
      case "last":
        newPage = session.data.totalPages;
        break;
    }

    if (newPage === session.data.currentPage) {
      await interaction.deferUpdate();
      return;
    }

    session.data.currentPage = newPage;
    const result = this.createPageEmbed(session, newPage);

    await interaction.update({
      embeds: [result.embed],
      components: result.components,
    });
  }

  /**
   * Create embed and buttons for a specific page
   */
  private static createPageEmbed(session: PaginationSession, page: number): PaginationResult {
    const { data, formatFunction, title, color } = session;
    const startIndex = (page - 1) * data.itemsPerPage;
    const endIndex = Math.min(startIndex + data.itemsPerPage, data.items.length);
    const pageItems = data.items.slice(startIndex, endIndex);

    const embed = new EmbedBuilder()
      .setTitle(`${title} (Page ${page}/${data.totalPages})`)
      .setColor(color || 0x3498db)
      .setTimestamp()
      .setFooter({ text: `Showing ${startIndex + 1}-${endIndex} of ${data.items.length} items` });

    const itemList = pageItems.map((item, index) => formatFunction(item, startIndex + index)).join("\n");

    embed.setDescription(itemList || "No items on this page.");

    const components = this.createNavigationButtons(session.sessionId, page, data.totalPages);

    return {
      embed,
      components,
      hasNextPage: page < data.totalPages,
      hasPreviousPage: page > 1,
    };
  }

  /**
   * Create navigation buttons for pagination
   */
  private static createNavigationButtons(
    sessionId: string,
    currentPage: number,
    totalPages: number
  ): ActionRowBuilder<ButtonBuilder>[] {
    const row = new ActionRowBuilder<ButtonBuilder>();

    // First page button
    const firstButton = new ButtonBuilder()
      .setCustomId(`pagination_${sessionId}_first_1`)
      .setLabel("⏮️")
      .setStyle(ButtonStyle.Secondary)
      .setDisabled(currentPage === 1);

    // Previous page button
    const prevButton = new ButtonBuilder()
      .setCustomId(`pagination_${sessionId}_prev_${currentPage - 1}`)
      .setLabel("◀️")
      .setStyle(ButtonStyle.Primary)
      .setDisabled(currentPage === 1);

    // Page indicator (disabled button showing current page)
    const pageButton = new ButtonBuilder()
      .setCustomId(`pagination_${sessionId}_page_${currentPage}`)
      .setLabel(`${currentPage}/${totalPages}`)
      .setStyle(ButtonStyle.Secondary)
      .setDisabled(true);

    // Next page button
    const nextButton = new ButtonBuilder()
      .setCustomId(`pagination_${sessionId}_next_${currentPage + 1}`)
      .setLabel("▶️")
      .setStyle(ButtonStyle.Primary)
      .setDisabled(currentPage === totalPages);

    // Last page button
    const lastButton = new ButtonBuilder()
      .setCustomId(`pagination_${sessionId}_last_${totalPages}`)
      .setLabel("⏭️")
      .setStyle(ButtonStyle.Secondary)
      .setDisabled(currentPage === totalPages);

    row.addComponents(firstButton, prevButton, pageButton, nextButton, lastButton);

    return [row];
  }

  /**
   * Parse button custom ID to extract pagination data
   */
  private static parseButtonId(customId: string): ButtonInteractionData | null {
    const parts = customId.split("_");
    if (parts.length < 4 || parts[0] !== "pagination") {
      return null;
    }

    const sessionId = parts[1];
    const action = parts[2] as "prev" | "next" | "first" | "last";
    const page = parseInt(parts[3], 10);

    if (isNaN(page)) {
      return null;
    }

    return { sessionId, action, page };
  }

  /**
   * Generate a unique session ID
   */
  private static generateSessionId(): string {
    return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
  }

  /**
   * Clean up expired sessions
   */
  static cleanupExpiredSessions(): void {
    const now = new Date();
    for (const [sessionId, session] of this.sessions.entries()) {
      if (now.getTime() - session.createdAt.getTime() > this.DEFAULT_TIMEOUT) {
        this.sessions.delete(sessionId);
      }
    }
  }

  /**
   * Get active session count (for debugging)
   */
  static getActiveSessionCount(): number {
    return this.sessions.size;
  }
}
