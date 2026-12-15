# Changelog

## 2.1.0 (2026-12-15)

Ready to host on BaseBrick (or any Docker host behind an egress proxy), from what two bots built on this template had to fix by hand.

### ⚠️ Breaking changes

- **`bot.currentUser` and `bot.currentUsedCommand` are removed.** They were shared by every interaction, so an embed could show someone else as its author. Pass the interaction instead: `new EmbedBuilder(color, interaction)`.
- **`package-lock.json` is committed** and the CI and the image use `npm ci`.

### ✨ Added

- **Commands registered by the bot itself in production** (`NODE_ENV=production`, no `DEV_GUILD_ID`), at startup and only when they changed (`src/handlers/sync.ts`). A warning when `DEV_GUILD_ID` is left in production.
- **Commands per server**: a `module` field and `isModuleEnabled` (`src/config/modules.ts`) hide a module's commands where a server turned it off.
- **Egress proxy for the gateway** (`src/proxy.ts`, `NODE_USE_ENV_PROXY=1`): `ws` ignores `HTTPS_PROXY`, so the bot never connected behind one.
- **Docker image for production**: distroless, UID 65532, read-only root filesystem, base images pinned by digest; `image.yml` scans it with Trivy and publishes it to GHCR, tagged `main` for automatic deployment.
- **API client** (`src/api/client.ts`, `API_URL`, `API_KEY`) that waits for the API at startup with growing delays.
- **Persistent components by prefix**: `registerButtonPrefix`, `registerSelectMenuPrefix`, `registerModalPrefix`.
- **`npm run invite`** with the permissions of `src/config/permissions.ts`; an intents table in the README and a clear message when Discord refuses a privileged intent (4014).
- **`src/config/messages.ts`**: every user-facing message of the template in one file, to translate.
- **`OptionBuilder`**: `setMinValue`, `setMaxValue`, `setMinLength`, `setMaxLength`.

## 2.0.1 (2026-12-14)

### 🐛 Fixed

- **Buttons and select menus handled by a collector** no longer get "Action not found.": the global handlers answered every component without a registered action first, so the collector of the command could not answer and Discord showed "The application did not respond". Unregistered components are now left to collectors; if nothing answers within 2 seconds (collector ended, bot restarted), the user is told the menu expired (`expireUnlessHandled` in `src/utils/reply.ts`).
- Component clicks are logged at `debug` level instead of `info`.

## 2.0.0 (2026-12-13)

A full refresh of the template: current tooling, every recent discord.js feature, and what a modern starter is expected to ship (deploy script, validated config, cooldowns, tests, CI, Docker).

### ⚠️ Breaking changes

- **Node.js 24 or newer** is required.
- **Commands are no longer registered at every start.** Run `npm run deploy` when command definitions change (see the README). `bot.restRequest` was removed.
- **Scripts renamed**: `start:dev` → `start`, `start:dev:watch` → `dev`, `prettier-code` → `format`, `setup-cli` → `cli`. The CLI now runs with `npm run cli -- <command>` instead of a global `discord-bot-cli` link.
- **Only the `Guilds` intent** is requested by default (it used to also request `GuildMembers`, `GuildPresences` and `MessageContent`, which make the login fail unless enabled in the Developer Portal).
- **`.env` is no longer committed**: copy `.env.example`. The `.env` is validated at startup and the bot stops with a clear message when it is wrong.
- **Modals** take `LabelBuilder`/`TextDisplayBuilder` components instead of `ActionRowBuilder<TextInputBuilder>` (the action row API is deprecated by Discord).
- **The `ready` event** is now `Events.ClientReady` (`clientReady`), following discord.js.
- **Prettier was replaced by Biome** (lint + format), with the same style (single quotes, semicolons, trailing commas, 2 spaces, 80 columns).
- `DiscordBot.getDiscriminator()` was removed (Discord dropped discriminators).

### ✨ Added

- **Autocomplete**: `OptionBuilder.setAutocomplete(true)` and an `autocomplete` function in command files.
- **Message context menus** (`ApplicationCommandType.Message`), next to user context menus.
- **Components V2** example: containers, sections with button accessories, separators, media galleries.
- **Modern modals**: labels, text displays, select menus and file uploads in modals.
- **Command settings**: `contexts`, `integrationTypes` (user-installable apps), `defaultMemberPermissions`, `nsfw`.
- **Localizations**: `nameLocalizations`/`descriptionLocalizations` on commands, `setNameLocalizations`/`setDescriptionLocalizations` on options.
- **Cooldowns**: `cooldown: <seconds>` per command and per user. Developers are exempt.
- **`npm run deploy`** and **`npm run deploy:clear`**: register or remove the commands, on `DEV_GUILD_ID` (instant) or globally.
- **Environment validation** (`src/config/env.ts`): lists every problem at once, strips quotes kept by `docker run --env-file`.
- **Graceful shutdown** on `SIGINT`/`SIGTERM`.
- **Docker**: `Dockerfile`, `docker-compose.yml` and `.dockerignore`.
- **Tests** with the built-in `node:test` runner, and `npm run check` (typecheck + lint + tests).
- **GitHub Actions CI** running the same checks on every push and pull request.
- **Duplicate command names** are now reported at load time.
- Example commands: `/example autocomplete`, `/example components`, *User info* and *Message info* context menus. `/ping` shows the latency, a cooldown and a French translation.
- English and French documentation (`README.md`, `README.fr.md`).

### 🔄 Changed

- discord.js 14.17 → **14.28.1**, TypeScript 5 → **7**, commander 13 → 15, inquirer 12 → 16, consola 3.4.
- **tsx** replaces ts-node, nodemon and tsconfig-paths: no global install, path aliases resolved out of the box, built-in watch mode.
- `MessageFlags.Ephemeral` replaces the deprecated `ephemeral: true` everywhere.
- The "already replied → follow-up, else reply" logic (copied in 5 files) is now one helper, `replyEphemeral`. The command checks (exists, developer-only, cooldown) are one function, `guardCommand`.
- Events are loaded **before** logging in, so `clientReady` can't be missed.
- `ICommandFile.flags` accepts every reply flag discord.js allows, including `IsComponentsV2`.
- Errors are logged with consola instead of `console.error`, and modal errors are now caught and reported to the user.
- The CLI only offers flags that are valid on a reply, escapes quotes in generated code (descriptions with apostrophes used to break the file) and generates numeric choices for `Integer`/`Number` options.

### 🐛 Fixed

- **Select menus never worked**: their handler listened to the raw `interactionCreate` event and the dispatcher never routed them. All select menu types are now routed.
- Loading command, event and modal files on Windows with an absolute path.
- Empty `choices` arrays were sent with every option, which Discord rejects alongside autocomplete.
- `isDeveloper` crashed when `DEVS_ID` was missing.
- `EmbedBuilder` crashed when used outside a command (for example in a button handler after a restart).
- The CLI `setup` wrote an extra `"` at the end of `DEVS_ID`.
- The README cloned another repository and referred to `DEV_ID` instead of `DEVS_ID`.

### 🗑️ Removed

- Unused or replaced dependencies: `axios`, `glob` (Node's `fs.glob`), `dotenv` (Node's `process.loadEnvFile`), `prettier`, `tsconfig-paths`.
- The dead `pkg` configuration (Node 16 targets) and the `bin` entry.

### Upgrading from 1.x

1. Install Node.js 24+, then delete `node_modules` and run `npm install`.
2. Copy `.env.example` to `.env` and put your values back in.
3. Replace `ephemeral: true` with `flags: MessageFlags.Ephemeral` in your code.
4. In events, rename `name: 'ready'` to `name: Events.ClientReady`.
5. Rewrite modals with labels:
   ```ts
   // v1
   new ActionRowBuilder<TextInputBuilder>().addComponents(
     new TextInputBuilder().setCustomId('name').setLabel('Name').setStyle(TextInputStyle.Short),
   ),
   // v2
   new LabelBuilder().setLabel('Name').setTextInputComponent(
     new TextInputBuilder().setCustomId('name').setStyle(TextInputStyle.Short),
   ),
   ```
6. If your bot uses members, presences or message content, add the intents back in `src/index.ts`.
7. Run `npm run deploy` once, then `npm start`.
8. Run `npm run check` to catch the rest.
