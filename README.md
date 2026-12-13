<div align="center">

# Discord Bot TypeScript Template

**A ready-to-use, file-based Discord bot starter on discord.js v14 and TypeScript**

[![CI](https://github.com/SkyDroxy/Discord-Bot-Typescript-Template/actions/workflows/ci.yml/badge.svg)](https://github.com/SkyDroxy/Discord-Bot-Typescript-Template/actions/workflows/ci.yml)
![discord.js](https://img.shields.io/badge/discord.js-14.28-5865F2?logo=discord&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-24+-339933?logo=node.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-7-3178C6?logo=typescript&logoColor=white)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

🇬🇧 English · [🇫🇷 Français](README.fr.md)

</div>

---

## Table of contents

- [Features](#-features)
- [Quick start](#-quick-start)
- [Installation, step by step](#-installation-step-by-step)
- [Scripts](#-scripts)
- [Writing commands](#-writing-commands)
- [Buttons, select menus and modals](#-buttons-select-menus-and-modals)
- [Events](#-events)
- [Deploying the commands](#-deploying-the-commands)
- [Running with Docker](#-running-with-docker)
- [CLI](#-cli)
- [Quality: lint, tests, CI](#-quality-lint-tests-ci)
- [Project structure](#-project-structure)
- [Upgrading from v1](#-upgrading-from-v1)

## ✨ Features

| | |
|---|---|
| 📁 **File-based** | Drop a file in `src/commands`, `src/events` or `src/modals`: it is loaded automatically. |
| 🌳 **Subcommands from names** | A command named `"example autocomplete"` becomes `/example autocomplete` (up to `command group subcommand`). |
| 🔎 **Autocomplete** | `.setAutocomplete(true)` on an option, plus an `autocomplete` function in the file. |
| 🖱️ **Context menus** | User and message commands (right click › Apps). |
| 🧩 **Components** | Buttons and all select menus, with the handler written next to the component (`setAction`). |
| 🧱 **Components V2** | Containers, sections, separators, media galleries. |
| 📝 **Modern modals** | Labels with text inputs, select menus and file uploads. |
| 🌍 **Localizations** | Translated command names and descriptions, native to Discord. |
| ⏱️ **Cooldowns** | `cooldown: 5` on a command, per user. |
| 🔐 **Access control** | Developer-only commands, `defaultMemberPermissions`, `contexts`, user-installable apps. |
| ✅ **Validated config** | A clear error at startup when the `.env` is wrong. |
| 🚀 **Separate deploy** | Commands are registered with `npm run deploy`, on one server or globally. |
| 🐳 **Docker** | `Dockerfile` and `docker-compose.yml` included. |
| 🧪 **Quality** | Biome (lint + format), `node:test` tests and a GitHub Actions CI. |
| 🛠️ **CLI** | Generates new commands interactively. |

## ⚡ Quick start

```sh
git clone https://github.com/SkyDroxy/Discord-Bot-Typescript-Template.git my-bot
cd my-bot
npm install
cp .env.example .env      # then fill it in
npm run deploy            # register the slash commands
npm start
```

## 📦 Installation, step by step

### 1. Prerequisites

- [Node.js](https://nodejs.org/) **24 or newer** (`node -v` to check)
- A Discord account

### 2. Create the bot on Discord

1. Open the [Developer Portal](https://discord.com/developers/applications) and click **New Application**.
2. In **Bot**, click **Reset Token** and copy the token. It is a password: never share or commit it.
3. Still in **Bot**, enable the *Privileged Gateway Intents* only if you need them (members, presences, message content). The template does not.
4. Invite the bot to your server with this link, replacing `APPLICATION_ID` (found in **General Information**):
   ```
   https://discord.com/oauth2/authorize?client_id=APPLICATION_ID&scope=bot+applications.commands&permissions=0
   ```

> 💡 To copy IDs (user, server) in Discord, enable **Settings › Advanced › Developer Mode**, then right click › *Copy ID*.

### 3. Configure

Copy `.env.example` to `.env` (or run `npm run cli -- setup`):

```env
BOT_TOKEN="your_bot_token"
DEVS_ID="your_discord_id"     # comma-separated for several developers
DEV_GUILD_ID=""               # optional: register the commands on this server only
```

| Variable | Required | Description |
|---|---|---|
| `BOT_TOKEN` | ✅ | The bot token. |
| `DEVS_ID` | | Users allowed to run `developer: true` commands. They also skip cooldowns. |
| `DEV_GUILD_ID` | | When set, `npm run deploy` registers the commands on this server only. Updates are instant, which is ideal while developing. |

A `.env.local` file, if present, overrides `.env`. Both are git-ignored.

### 4. Register the commands and start

```sh
npm run deploy
npm start          # or npm run dev to restart on every change
```

## 📜 Scripts

| Command | Description |
|---|---|
| `npm start` | Starts the bot. |
| `npm run dev` | Starts the bot and restarts it on every file change. |
| `npm run deploy` | Registers the commands with Discord (`DEV_GUILD_ID` or global). |
| `npm run deploy:clear` | Removes all registered commands. |
| `npm run check` | Typecheck + lint + tests, the same checks as the CI. |
| `npm run typecheck` | Type checks without running. |
| `npm run lint` / `npm run format` | Checks / fixes lint and formatting (Biome). |
| `npm test` | Runs the tests. |
| `npm run cli -- <command>` | Runs the CLI. |

## 💬 Writing commands

Every file in `src/commands` (any subfolder) that exports a `command` is loaded. Folders are only for organization.

### A simple slash command

```ts
// src/commands/client/ping.ts
import { type ChatInputCommandInteraction, MessageFlags } from 'discord.js';
import type { DiscordBot } from '@client/discord.bot';

export const command: ICommandFile = {
  name: 'ping',
  description: 'Replies with Pong!',
  developer: false,
  flags: MessageFlags.Ephemeral,
  execute: async (bot: DiscordBot, interaction: ChatInputCommandInteraction) => {
    await interaction.reply({ content: `Pong! ${bot.ws.ping}ms`, flags: command.flags });
  },
};
```

### Subcommands

The name drives the structure: no extra code needed.

| `name` | Discord command |
|---|---|
| `'ping'` | `/ping` |
| `'example autocomplete'` | `/example autocomplete` |
| `'admin user ban'` | `/admin user ban` (group `user`) |

### Options

```ts
import { ApplicationCommandOptionType } from 'discord.js';
import { OptionBuilder } from '@/builders/option.builder';

options: [
  new OptionBuilder()
    .setName('amount')
    .setDescription('How many?')
    .setType(ApplicationCommandOptionType.Integer)
    .setRequired(true)
    .addChoice({ name: 'One', value: 1 })
    .build(),
],
```

Read them in `execute` with `interaction.options.getInteger('amount')`.

### Autocomplete

```ts
options: [
  new OptionBuilder().setName('fruit').setDescription('A fruit').setAutocomplete(true).build(),
],
autocomplete: async (bot, interaction) => {
  const typed = interaction.options.getFocused().toLowerCase();
  await interaction.respond(
    fruits.filter((f) => f.toLowerCase().startsWith(typed)).slice(0, 25)
      .map((f) => ({ name: f, value: f })),
  );
},
```

See [`examples/autocomplete.ts`](src/commands/examples/autocomplete.ts).

### Context menus

```ts
export const command: ICommandFile = {
  name: 'User info',              // spaces and capitals are allowed here
  description: '',
  type: ApplicationCommandType.User,   // or ApplicationCommandType.Message
  developer: false,
  execute: async (bot, interaction: UserContextMenuCommandInteraction) => {
    await interaction.reply(`${interaction.targetUser.tag}`);
  },
};
```

See [`context-menus/`](src/commands/context-menus).

### Command settings

| Field | Description |
|---|---|
| `developer` | Only users listed in `DEVS_ID` can run it. |
| `cooldown` | Seconds between two uses, per user. Developers are exempt. |
| `flags` | Reply flags, e.g. `MessageFlags.Ephemeral` or `MessageFlags.IsComponentsV2`. |
| `nameLocalizations` / `descriptionLocalizations` | Translations, e.g. `{ [Locale.French]: 'Répond Pong !' }`. For a subcommand, they apply to its last part. |
| `defaultMemberPermissions` | Permissions needed to see the command, e.g. `PermissionFlagsBits.ManageMessages`. |
| `contexts` | Where it can be used: `Guild`, `BotDM`, `PrivateChannel`. |
| `integrationTypes` | `GuildInstall`, `UserInstall` (user-installable apps). |
| `nsfw` | Age-restricted command. |

`defaultMemberPermissions`, `contexts`, `integrationTypes` and `nsfw` belong to the top-level command: for subcommands, set them on any file of the command.

> **User-installable apps**: enable **User Install** in the Developer Portal (*Installation*), then set `integrationTypes: [GuildInstall, UserInstall]` and add `PrivateChannel` to `contexts`.

### Components V2

Set the `MessageFlags.IsComponentsV2` flag and send a layout instead of `content`/`embeds`:

```ts
const container = new ContainerBuilder()
  .setAccentColor(Colors.Blurple)
  .addTextDisplayComponents(new TextDisplayBuilder().setContent('## Hello'))
  .addSeparatorComponents(new SeparatorBuilder())
  .addMediaGalleryComponents(new MediaGalleryBuilder().addItems((i) => i.setURL(url)));

await interaction.reply({ components: [container], flags: MessageFlags.IsComponentsV2 });
```

See [`examples/components-v2.ts`](src/commands/examples/components-v2.ts).

## 🧩 Buttons, select menus and modals

### Buttons and select menus

The template's builders take the handler right where the component is created:

```ts
import { ButtonBuilder } from '@/builders/button.builder';

new ButtonBuilder()
  .setLabel('Next')
  .setStyle(ButtonStyle.Primary)
  .setAction('next-page', async (bot, interaction) => {
    await interaction.update({ embeds: [embed.nextPage()] });
  });
```

`StringSelectMenuBuilder`, `UserSelectMenuBuilder`, `RoleSelectMenuBuilder`, `ChannelSelectMenuBuilder` and `MentionableSelectMenuBuilder` work the same way (`@/builders/select-menu.builder`).

> The `customId` given to `setAction` must be unique across the bot.

### Paginated embeds

```ts
const embed = new EmbedBuilder(Colors.Orange).setPagination({ items: fields, itemsPerPage: 5 });
embed.nextPage(); embed.previousPage();
```

### Modals

A modal is a file in `src/modals` exporting `modal`:

```ts
export const modal: IModal = {
  customId: 'feedback',
  title: 'Feedback',
  developer: false,
  ephemeral: true,
  components: [
    new LabelBuilder().setLabel('Your name')
      .setTextInputComponent(new TextInputBuilder().setCustomId('name').setStyle(TextInputStyle.Short)),
    new LabelBuilder().setLabel('Screenshot')
      .setFileUploadComponent(new FileUploadBuilder().setCustomId('file')),
  ],
  execute: async (bot, interaction) => {
    const name = interaction.fields.getTextInputValue('name');
    const files = interaction.fields.getUploadedFiles('file');
  },
};
```

Open it from a command: `await interaction.showModal(bot.modals.get('feedback').builder)`. Full example: [`modal-template.ts`](src/modals/templates/modal-template.ts).

## 📡 Events

Files in `src/events` export an `event`:

```ts
import { Events, type GuildMember } from 'discord.js';

export const event: IEvent = {
  name: Events.GuildMemberAdd,
  once: false,
  execute: async (bot, member: GuildMember) => {
    bot.logger.info(`${member.user.tag} joined`);
  },
};
```

`interactionCreate` dispatches every interaction to the matching `*InteractionCreate` file in `src/events/interactions`.

> The bot only requests the `Guilds` intent. For other events, add the intents in [`src/index.ts`](src/index.ts) and, for privileged ones, enable them in the Developer Portal.

## 🚀 Deploying the commands

Discord stores the command definitions: they don't need to be sent at every start, and Discord limits command creations per day. So run `npm run deploy` **only when a command is added, removed or its definition changes** (name, description, options, settings). Changing the code of `execute` does not need a deploy.

- With `DEV_GUILD_ID`: the commands are registered on that server, instantly.
- Without it: they are global, on every server and DM.

Switching from guild to global? Run `npm run deploy:clear` with `DEV_GUILD_ID` set first, or the commands will show twice on that server.

## 🐳 Running with Docker

```sh
docker compose up -d --build
```

or without Compose:

```sh
docker build -t my-bot .
docker run -d --env-file .env --restart unless-stopped my-bot
```

The `.env` file is never copied into the image. Run `npm run deploy` from your machine (or `docker run --rm --env-file .env my-bot ./node_modules/.bin/tsx src/deploy.ts`).

## 🛠️ CLI

```sh
npm run cli -- setup          # writes the .env interactively
npm run cli -- new command    # generates a command file (folder, options, choices, flags)
```

## 🧪 Quality: lint, tests, CI

- **Biome** checks lint and formatting: `npm run lint`, auto-fix with `npm run format`.
- **Tests** use the built-in `node:test` runner (`tests/`). They check the file → command mapping and that every command in `src/commands` produces a payload Discord accepts.
- **CI**: `.github/workflows/ci.yml` runs typecheck, lint and tests on every push and pull request.

## 🗂️ Project structure

```
src/
├── builders/     Command/option builders, buttons and select menus with setAction, paginated embed
├── cli/          Scaffolding CLI
├── client/       DiscordBot class (singleton)
├── commands/     One file per command
├── common/@types Global types (ICommandFile, IEvent, IModal…)
├── config/       .env loading and validation
├── events/       Discord events
├── handlers/     Loaders for commands, events and modals
├── modals/       One file per modal
├── utils/        File loader, cooldowns, guards, replies
├── deploy.ts     Command registration script
└── index.ts      Entry point (intents, graceful shutdown)
tests/            Tests and fixtures
```

Path aliases: `@/*`, `@builders/*`, `@client/*`, `@commands/*`, `@events/*`, `@handlers/*`, `@modals/*`, `@utils/*`.

## ⬆️ Upgrading from v1

See [CHANGELOG.md](CHANGELOG.md#upgrading-from-1x) for the breaking changes and how to migrate.

## 📄 License

[MIT](LICENSE) © SkyDroxy
