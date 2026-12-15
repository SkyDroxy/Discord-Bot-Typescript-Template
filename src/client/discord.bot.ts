import { type ConsolaInstance, consola } from 'consola';
import {
  type AnySelectMenuInteraction,
  type ButtonInteraction,
  Client,
  type ClientOptions,
  Collection,
  type ModalBuilder,
  type ModalSubmitInteraction,
} from 'discord.js';
import { getEnv } from '@/config/env';
import { handleCommands } from '@/handlers/commands.handler';
import { handleEvents } from '@/handlers/events.handler';
import { handleModals } from '@/handlers/modals.handler';
import { findByPrefix } from '@/utils/prefix';

type Handler<I> = (bot: DiscordBot, interaction: I) => Promise<void>;

export class DiscordBot extends Client {
  private static instance: DiscordBot;
  logger: ConsolaInstance = consola;
  logged: boolean = false;
  events: Collection<string, IEvent> = new Collection();
  commands: Collection<string, ICommandFile> = new Collection();
  modals: Collection<string, { builder: ModalBuilder; file: IModal }> =
    new Collection();
  buttonActions: Collection<
    string,
    {
      execute: (
        bot: DiscordBot,
        interaction: ButtonInteraction,
      ) => Promise<void>;
    }
  > = new Collection();
  selectMenuActions: Collection<
    string,
    {
      execute: (
        bot: DiscordBot,
        interaction: AnySelectMenuInteraction,
      ) => Promise<void>;
    }
  > = new Collection();
  /**
   * Persistent components whose custom id carries data (`ticket:close:<id>`): looked up by
   * prefix after the exact ids, so they keep working after a restart.
   */
  buttonPrefixes = new Map<string, Handler<ButtonInteraction>>();
  selectMenuPrefixes = new Map<string, Handler<AnySelectMenuInteraction>>();
  modalPrefixes = new Map<string, Handler<ModalSubmitInteraction>>();
  /** Resolves once API_URL answers /health (src/api/client.ts); resolved when there is no API. */
  apiReady: Promise<void> = Promise.resolve();

  private constructor(options: ClientOptions) {
    super(options);
  }

  public static getInstance(options?: ClientOptions): DiscordBot {
    if (!DiscordBot.instance) {
      if (!options) {
        throw new Error('Options must be provided for the first instantiation');
      }
      DiscordBot.instance = new DiscordBot(options);
    }
    return DiscordBot.instance;
  }

  public async start() {
    getEnv(); // fail fast on a bad .env, before loading anything
    this.logger.info(`Bot starting..`);

    // Events are registered before login so `clientReady` is never missed
    this.logger.info(`Loading events..`);
    await handleEvents(this);

    await this.login(getEnv().botToken);
    this.logger.success(`Bot Started!`);
    this.logged = true;

    this.logger.info(`Loading commands..`);
    await handleCommands(this);

    this.logger.info(`Loading modals...`);
    await handleModals(this);

    this.logger.success('Everything is ready!');
  }

  public async stop() {
    this.logger.info('Destroying bot..');
    await this.destroy();
    this.logged = false;
  }

  /** e.g. `registerButtonPrefix('ticket:close:', handler)`, from a module loaded at startup. */
  public registerButtonPrefix(
    prefix: string,
    execute: Handler<ButtonInteraction>,
  ) {
    this.buttonPrefixes.set(prefix, execute);
  }

  public registerSelectMenuPrefix(
    prefix: string,
    execute: Handler<AnySelectMenuInteraction>,
  ) {
    this.selectMenuPrefixes.set(prefix, execute);
  }

  /** For modals built on the fly (`showModal` with a custom id such as `refuse:<id>`). */
  public registerModalPrefix(
    prefix: string,
    execute: Handler<ModalSubmitInteraction>,
  ) {
    this.modalPrefixes.set(prefix, execute);
  }

  public findButtonAction(
    customId: string,
  ): Handler<ButtonInteraction> | undefined {
    return (
      this.buttonActions.get(customId)?.execute ??
      findByPrefix(this.buttonPrefixes, customId)
    );
  }

  public findSelectMenuAction(
    customId: string,
  ): Handler<AnySelectMenuInteraction> | undefined {
    return (
      this.selectMenuActions.get(customId)?.execute ??
      findByPrefix(this.selectMenuPrefixes, customId)
    );
  }

  public getIdentifier(): string | undefined {
    return this.user?.id;
  }

  public getAvatarURL(): string | null | undefined {
    return this.user?.displayAvatarURL();
  }

  public getUsername(): string | undefined {
    return this.user?.username;
  }

  public getTag(): string | undefined {
    return this.user?.tag;
  }

  public isVerified(): boolean | undefined {
    return this.user?.verified;
  }

  public isDeveloper(userId: string): boolean {
    return getEnv().devIds.includes(userId);
  }
}
