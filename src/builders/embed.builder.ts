import {
  type BaseInteraction,
  type ColorResolvable,
  EmbedBuilder as DiscordEmbedBuilder,
  type EmbedData,
  type EmbedField,
} from 'discord.js';
import { DiscordBot } from '@/client/discord.bot';

interface PaginationOptions {
  items: EmbedField[];
  itemsPerPage: number;
  currentPage?: number;
}

export class EmbedBuilder extends DiscordEmbedBuilder {
  private client: DiscordBot = DiscordBot.getInstance();
  private paginationOptions?: PaginationOptions;
  private commandName = '';

  /**
   * `interaction`: author = the person who used it, footer = the command name. It is passed
   * explicitly because several interactions run at the same time.
   */
  constructor(
    color?: ColorResolvable,
    interaction?: BaseInteraction,
    data?: EmbedData,
  ) {
    super(data);
    if (interaction?.isCommand()) this.commandName = interaction.commandName;

    if (this.commandName)
      this.setFooter({
        text: this.commandName,
        iconURL: this.client.getAvatarURL(),
      });

    if (interaction)
      this.setAuthor({
        name: interaction.user.username,
        iconURL: interaction.user.displayAvatarURL(),
      });

    this.setColor(color);
  }

  public setPagination(options: PaginationOptions): this {
    this.paginationOptions = options;
    if (!this.paginationOptions.currentPage)
      this.paginationOptions.currentPage = 1;
    this.updatePagination();
    return this;
  }

  private updatePagination(): void {
    if (!this.paginationOptions) return;

    const { items, itemsPerPage, currentPage } = this.paginationOptions;
    const start = (currentPage - 1) * itemsPerPage;
    const end = start + itemsPerPage;
    const paginatedItems = items.slice(start, end);

    this.setFields(paginatedItems);
    this.setFooter({
      text: `Page ${currentPage} / ${Math.ceil(items.length / itemsPerPage)}${this.commandName ? ` | ${this.commandName}` : ''}`,
      iconURL: this.client.getAvatarURL(),
    });
  }

  public nextPage(): this {
    if (!this.paginationOptions) return this;

    this.paginationOptions.currentPage++;
    if (
      this.paginationOptions.currentPage >
      Math.ceil(
        this.paginationOptions.items.length /
          this.paginationOptions.itemsPerPage,
      )
    ) {
      this.paginationOptions.currentPage = 1;
    }
    this.updatePagination();
    return this;
  }

  public previousPage(): this {
    if (!this.paginationOptions) return this;

    this.paginationOptions.currentPage--;
    if (this.paginationOptions.currentPage < 1) {
      this.paginationOptions.currentPage = Math.ceil(
        this.paginationOptions.items.length /
          this.paginationOptions.itemsPerPage,
      );
    }
    this.updatePagination();
    return this;
  }
}
