/**
 * Discord-related type definitions
 */

import { EmbedBuilder, ActionRowBuilder, ButtonBuilder } from "discord.js";
import { Player } from "./user.js";

export interface PaginationOptions {
  itemsPerPage?: number;
  showPageNumbers?: boolean;
  timeout?: number;
}

export interface PaginationData<T = Player> {
  items: T[];
  currentPage: number;
  totalPages: number;
  itemsPerPage: number;
}

export interface PaginationResult {
  embed: EmbedBuilder;
  components: ActionRowBuilder<ButtonBuilder>[];
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface PaginationSession {
  sessionId: string;
  userId: string;
  commandName: string;
  data: PaginationData<any>;
  formatFunction: (item: any, index: number) => string;
  title: string;
  color?: number;
  createdAt: Date;
}

export interface ButtonInteractionData {
  sessionId: string;
  action: "prev" | "next" | "first" | "last";
  page: number;
}

export interface EmbedFieldData {
  name: string;
  value: string;
  inline?: boolean;
}
