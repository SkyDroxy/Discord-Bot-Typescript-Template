<div align="center">

# Discord Bot TypeScript Template

**Un template de bot Discord prêt à l'emploi, basé sur des fichiers, avec discord.js v14 et TypeScript**

[![CI](https://github.com/SkyDroxy/Discord-Bot-Typescript-Template/actions/workflows/ci.yml/badge.svg)](https://github.com/SkyDroxy/Discord-Bot-Typescript-Template/actions/workflows/ci.yml)
![discord.js](https://img.shields.io/badge/discord.js-14.28-5865F2?logo=discord&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-24+-339933?logo=node.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-7-3178C6?logo=typescript&logoColor=white)
[![Licence : MIT](https://img.shields.io/badge/Licence-MIT-yellow.svg)](LICENSE)

[🇬🇧 English](README.md) · 🇫🇷 Français

</div>

---

## Sommaire

- [Fonctionnalités](#-fonctionnalités)
- [Démarrage rapide](#-démarrage-rapide)
- [Installation pas à pas](#-installation-pas-à-pas)
- [Scripts](#-scripts)
- [Écrire des commandes](#-écrire-des-commandes)
- [Boutons, menus déroulants et modals](#-boutons-menus-déroulants-et-modals)
- [Events](#-events)
- [Déployer les commandes](#-déployer-les-commandes)
- [Lancer avec Docker](#-lancer-avec-docker)
- [CLI](#-cli)
- [Qualité : lint, tests, CI](#-qualité--lint-tests-ci)
- [Structure du projet](#-structure-du-projet)
- [Passer de la v1 à la v2](#-passer-de-la-v1-à-la-v2)

## ✨ Fonctionnalités

| | |
|---|---|
| 📁 **Basé sur des fichiers** | Un fichier ajouté dans `src/commands`, `src/events` ou `src/modals` est chargé automatiquement. |
| 🌳 **Sous-commandes par le nom** | Une commande nommée `"example autocomplete"` devient `/example autocomplete` (jusqu'à `commande groupe sous-commande`). |
| 🔎 **Autocomplétion** | `.setAutocomplete(true)` sur une option, et une fonction `autocomplete` dans le fichier. |
| 🖱️ **Menus contextuels** | Commandes sur un utilisateur ou un message (clic droit › Applications). |
| 🧩 **Composants** | Boutons et tous les menus déroulants, avec le handler écrit à côté du composant (`setAction`). |
| 🧱 **Components V2** | Conteneurs, sections, séparateurs, galeries d'images. |
| 📝 **Modals modernes** | Labels avec champs texte, menus déroulants et envoi de fichiers. |
| 🌍 **Traductions** | Noms et descriptions des commandes traduits, nativement par Discord. |
| ⏱️ **Cooldowns** | `cooldown: 5` sur une commande, par utilisateur. |
| 🔐 **Contrôle d'accès** | Commandes réservées aux développeurs, `defaultMemberPermissions`, `contexts`, apps installables par l'utilisateur. |
| ✅ **Config validée** | Une erreur claire au démarrage quand le `.env` est faux. |
| 🚀 **Déploiement séparé** | Les commandes s'enregistrent avec `npm run deploy`, sur un serveur ou partout. |
| 🐳 **Docker** | `Dockerfile` distroless, `docker-compose.yml`, et une CI qui publie l'image sur GHCR (étiquette `main`), prête pour BaseBrick. |
| 🧪 **Qualité** | Biome (lint + formatage), tests `node:test` et CI GitHub Actions. |
| 🛠️ **CLI** | Génère de nouvelles commandes en répondant à quelques questions. |

## ⚡ Démarrage rapide

```sh
git clone https://github.com/SkyDroxy/Discord-Bot-Typescript-Template.git mon-bot
cd mon-bot
npm install
cp .env.example .env      # puis remplis-le
npm run deploy            # enregistre les commandes slash
npm start
```

## 📦 Installation pas à pas

### 1. Prérequis

- [Node.js](https://nodejs.org/) **24 ou plus récent** (vérifie avec `node -v`)
- Un compte Discord

### 2. Créer le bot sur Discord

1. Ouvre le [Developer Portal](https://discord.com/developers/applications) et clique sur **New Application**.
2. Dans **Bot**, clique sur **Reset Token** et copie le token. C'est un mot de passe : ne le partage jamais et ne le commite jamais.
3. Toujours dans **Bot**, active les *Privileged Gateway Intents* seulement si tu en as besoin (membres, présences, contenu des messages). Le template n'en utilise aucun.
4. Invite le bot sur ton serveur : une fois le `.env` rempli (étape 3), `npm run invite` affiche le lien, avec les permissions de [`src/config/permissions.ts`](src/config/permissions.ts). Ne demande que ce que tes fonctions utilisent, jamais Administrator.

> 💡 Pour copier un ID (utilisateur, serveur) dans Discord, active **Paramètres › Avancés › Mode développeur**, puis clic droit › *Copier l'identifiant*.

### 3. Configurer

Copie `.env.example` en `.env` (ou lance `npm run cli -- setup`) :

```env
BOT_TOKEN="your_bot_token"
DEVS_ID="your_discord_id"     # séparés par des virgules s'il y a plusieurs développeurs
DEV_GUILD_ID=""               # optionnel : enregistre les commandes sur ce serveur uniquement
```

| Variable | Obligatoire | Description |
|---|---|---|
| `BOT_TOKEN` | ✅ | Le token du bot. |
| `DEVS_ID` | | Utilisateurs autorisés à lancer les commandes `developer: true`. Ils ne sont pas soumis aux cooldowns. |
| `DEV_GUILD_ID` | | Si renseigné, `npm run deploy` enregistre les commandes sur ce serveur seulement. La mise à jour est instantanée : idéal pendant le développement. **Jamais en production** : le bot n'enregistrerait alors rien en global (il le signale au démarrage). |
| `API_URL` / `API_KEY` | | L'API de ton projet, utilisée par [`src/api/client.ts`](src/api/client.ts) (clé envoyée dans `x-api-key`). Le bot l'attend au démarrage. |

Un fichier `.env.local`, s'il existe, a priorité sur `.env`. Les deux sont ignorés par git.

### 4. Enregistrer les commandes et démarrer

```sh
npm run deploy
npm start          # ou npm run dev pour redémarrer à chaque modification
```

## 📜 Scripts

| Commande | Description |
|---|---|
| `npm start` | Démarre le bot. |
| `npm run dev` | Démarre le bot et le relance à chaque modification de fichier. |
| `npm run deploy` | Enregistre les commandes auprès de Discord (`DEV_GUILD_ID` ou global). |
| `npm run deploy:clear` | Supprime toutes les commandes enregistrées. |
| `npm run invite` | Affiche le lien d'installation avec les permissions du bot. |
| `npm run check` | Types + lint + tests, les mêmes vérifications que la CI. |
| `npm run typecheck` | Vérifie les types sans lancer le bot. |
| `npm run lint` / `npm run format` | Vérifie / corrige le lint et le formatage (Biome). |
| `npm test` | Lance les tests. |
| `npm run cli -- <commande>` | Lance le CLI. |

## 💬 Écrire des commandes

Tout fichier de `src/commands` (dans n'importe quel sous-dossier) qui exporte `command` est chargé. Les dossiers servent seulement à ranger.

### Une commande slash simple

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

### Sous-commandes

C'est le nom qui donne la structure : aucun code en plus.

| `name` | Commande Discord |
|---|---|
| `'ping'` | `/ping` |
| `'example autocomplete'` | `/example autocomplete` |
| `'admin user ban'` | `/admin user ban` (groupe `user`) |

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

Lis-les dans `execute` avec `interaction.options.getInteger('amount')`. Limites vérifiées par Discord : `.setMinValue()` / `.setMaxValue()` (Integer, Number), `.setMinLength()` / `.setMaxLength()` (String).

### Autocomplétion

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

Voir [`examples/autocomplete.ts`](src/commands/examples/autocomplete.ts).

### Menus contextuels

```ts
export const command: ICommandFile = {
  name: 'User info',              // espaces et majuscules autorisés ici
  description: '',
  type: ApplicationCommandType.User,   // ou ApplicationCommandType.Message
  developer: false,
  execute: async (bot, interaction: UserContextMenuCommandInteraction) => {
    await interaction.reply(`${interaction.targetUser.tag}`);
  },
};
```

Voir [`context-menus/`](src/commands/context-menus).

### Réglages d'une commande

| Champ | Description |
|---|---|
| `developer` | Seuls les utilisateurs de `DEVS_ID` peuvent la lancer. |
| `cooldown` | Secondes entre deux utilisations, par utilisateur. Les développeurs ne sont pas concernés. |
| `flags` | Flags de la réponse, par exemple `MessageFlags.Ephemeral` ou `MessageFlags.IsComponentsV2`. |
| `nameLocalizations` / `descriptionLocalizations` | Traductions, par exemple `{ [Locale.French]: 'Répond Pong !' }`. Pour une sous-commande, elles portent sur la dernière partie du nom. |
| `defaultMemberPermissions` | Permissions nécessaires pour voir la commande, par exemple `PermissionFlagsBits.ManageMessages`. |
| `contexts` | Où elle est utilisable : `Guild`, `BotDM`, `PrivateChannel`. |
| `integrationTypes` | `GuildInstall`, `UserInstall` (apps installables par l'utilisateur). |
| `nsfw` | Commande réservée aux adultes. |
| `module` | Module qu'un serveur peut couper, par exemple `'games'`. La commande est enregistrée serveur par serveur, seulement là où [`isModuleEnabled`](src/config/modules.ts) répond oui. Appelle `syncGuild(client, guildId)` quand un serveur change ses réglages. |

`defaultMemberPermissions`, `contexts`, `integrationTypes` et `nsfw` concernent la commande principale : pour des sous-commandes, mets-les dans n'importe quel fichier de la commande.

> **Apps installables par l'utilisateur** : active **User Install** dans le Developer Portal (*Installation*), puis mets `integrationTypes: [GuildInstall, UserInstall]` et ajoute `PrivateChannel` à `contexts`.

### Components V2

Ajoute le flag `MessageFlags.IsComponentsV2` et envoie une mise en page à la place de `content`/`embeds` :

```ts
const container = new ContainerBuilder()
  .setAccentColor(Colors.Blurple)
  .addTextDisplayComponents(new TextDisplayBuilder().setContent('## Salut'))
  .addSeparatorComponents(new SeparatorBuilder())
  .addMediaGalleryComponents(new MediaGalleryBuilder().addItems((i) => i.setURL(url)));

await interaction.reply({ components: [container], flags: MessageFlags.IsComponentsV2 });
```

Voir [`examples/components-v2.ts`](src/commands/examples/components-v2.ts).

## 🧩 Boutons, menus déroulants et modals

### Boutons et menus déroulants

Les builders du template prennent le handler là où le composant est créé :

```ts
import { ButtonBuilder } from '@/builders/button.builder';

new ButtonBuilder()
  .setLabel('Suivant')
  .setStyle(ButtonStyle.Primary)
  .setAction('next-page', async (bot, interaction) => {
    await interaction.update({ embeds: [embed.nextPage()] });
  });
```

`StringSelectMenuBuilder`, `UserSelectMenuBuilder`, `RoleSelectMenuBuilder`, `ChannelSelectMenuBuilder` et `MentionableSelectMenuBuilder` marchent de la même façon (`@/builders/select-menu.builder`).

> Le `customId` donné à `setAction` doit être unique dans tout le bot.

`setAction` vit en mémoire : après un redémarrage, les anciens messages ne retrouvent plus leur handler. Pour un composant qui doit continuer de marcher, et dont l'identifiant porte des données (`ticket:close:<id>`), enregistre un **préfixe** une fois au démarrage (dans un event comme `ready`, ou un module qu'il importe) :

```ts
bot.registerButtonPrefix('ticket:close:', async (bot, interaction) => {
  const ticketId = interaction.customId.slice('ticket:close:'.length);
  // …
});
```

`registerSelectMenuPrefix` et `registerModalPrefix` (modals construits à la volée avec `showModal`) marchent de la même façon. Les identifiants exacts passent d'abord, puis le plus long préfixe qui correspond.

### Embeds paginés

```ts
const embed = new EmbedBuilder(Colors.Orange, interaction).setPagination({ items: fields, itemsPerPage: 5 });
embed.nextPage(); embed.previousPage();
```

Passe l'interaction : l'auteur est la personne qui l'a utilisée, le pied de page le nom de la commande.

Tous les messages que le template envoie lui-même (erreurs, cooldown, menu expiré) sont dans [`src/config/messages.ts`](src/config/messages.ts) : traduis-les là.

### Modals

Un modal est un fichier de `src/modals` qui exporte `modal` :

```ts
export const modal: IModal = {
  customId: 'feedback',
  title: 'Feedback',
  developer: false,
  ephemeral: true,
  components: [
    new LabelBuilder().setLabel('Ton nom')
      .setTextInputComponent(new TextInputBuilder().setCustomId('name').setStyle(TextInputStyle.Short)),
    new LabelBuilder().setLabel('Capture d\'écran')
      .setFileUploadComponent(new FileUploadBuilder().setCustomId('file')),
  ],
  execute: async (bot, interaction) => {
    const name = interaction.fields.getTextInputValue('name');
    const files = interaction.fields.getUploadedFiles('file');
  },
};
```

Ouvre-le depuis une commande : `await interaction.showModal(bot.modals.get('feedback').builder)`. Exemple complet : [`modal-template.ts`](src/modals/templates/modal-template.ts).

## 📡 Events

Les fichiers de `src/events` exportent `event` :

```ts
import { Events, type GuildMember } from 'discord.js';

export const event: IEvent = {
  name: Events.GuildMemberAdd,
  once: false,
  execute: async (bot, member: GuildMember) => {
    bot.logger.info(`${member.user.tag} a rejoint`);
  },
};
```

`interactionCreate` envoie chaque interaction au fichier `*InteractionCreate` correspondant dans `src/events/interactions`.

### Intents

Le bot ne demande que `Guilds`. Ajoute un intent dans [`src/index.ts`](src/index.ts) seulement pour une fonction qui en a besoin :

| Fonction | Intent | Privilégié (Developer Portal › Bot) |
|---|---|---|
| Commandes, boutons, modals | `Guilds` | non |
| Arrivées et départs, changements de rôles, membres d'un rôle | `GuildMembers` | **oui**, Server Members |
| Invitations créées ou supprimées (récompenses d'invitation) | `GuildInvites` | non |
| Messages des serveurs (activité, compteurs), sans leur contenu | `GuildMessages` | non |
| Lire le texte des messages | `MessageContent` (avec `GuildMessages`) | **oui**, Message Content |
| Activité vocale | `GuildVoiceStates` | non |
| Présences | `GuildPresences` | **oui**, Presence |

Un intent privilégié qui n'est pas activé dans le Developer Portal fait refuser la connexion par Discord (code 4014) : le bot dit alors quel interrupteur activer.

## 🚀 Déployer les commandes

Discord garde les définitions des commandes en mémoire : inutile de les renvoyer à chaque démarrage, d'autant que Discord limite le nombre de créations par jour. Lance donc `npm run deploy` **seulement quand une commande est ajoutée, supprimée ou que sa définition change** (nom, description, options, réglages). Modifier le code de `execute` ne demande pas de déploiement.

- Avec `DEV_GUILD_ID` : les commandes sont enregistrées sur ce serveur, instantanément.
- Sans : elles sont globales, sur tous les serveurs et en MP.

Tu passes d'un serveur au global ? Lance d'abord `npm run deploy:clear` avec `DEV_GUILD_ID` renseigné, sinon les commandes apparaîtront en double sur ce serveur.

**En production, le bot enregistre lui-même ses commandes.** Avec `NODE_ENV=production` (posé par l'image Docker) et sans `DEV_GUILD_ID`, il compare au démarrage ses commandes à celles de Discord et ne les renvoie que si elles ont changé : déployer une nouvelle version suffit. Les commandes avec un `module` sont enregistrées serveur par serveur ([`src/handlers/sync.ts`](src/handlers/sync.ts)).

## 🐳 Lancer avec Docker

```sh
docker compose up -d --build
```

ou sans Compose :

```sh
docker build -t mon-bot .
docker run -d --env-file .env --restart unless-stopped mon-bot
```

Le fichier `.env` n'est jamais copié dans l'image. L'image pose `NODE_ENV=production` : le bot enregistre ses commandes au démarrage, donc pas de `DEV_GUILD_ID` dans le `.env` de production.

L'image est distroless (sans shell), tourne en UID 65532 et accepte une racine en lecture seule. `.github/workflows/image.yml` la construit à chaque push sur `main`, l'analyse avec Trivy et la publie sur GHCR, étiquetée par le SHA du commit et `main`.

### Héberger sur BaseBrick

Crée une application **en arrière-plan** avec l'image `ghcr.io/<owner>/<repo>` :

- variables : `BOT_TOKEN` (secret), `DEVS_ID`, et `API_URL` / `API_KEY` (secret) si le bot appelle une API du même projet. Utilise son adresse interne, `API_URL=http://<app de l'API>:3000` : ni relais, ni Internet. Jamais `DEV_GUILD_ID` ;
- onglet **Déploiements** : active **Déployer automatiquement** avec l'étiquette `main`. Chaque push sur `main` est alors déployé tout seul ;
- Internet ne passe que par le relais de sortie de BaseBrick (`HTTPS_PROXY`). L'image pose `NODE_USE_ENV_PROXY=1` et [`src/proxy.ts`](src/proxy.ts) passe le relais à la passerelle de Discord, qui ne lit pas `HTTPS_PROXY` elle-même. Sans lui, le bot ne se connecte jamais.

### Vérification et pages légales

Au-delà de 100 serveurs, Discord demande de vérifier le bot, avec l'adresse de ses **conditions d'utilisation** et de sa **politique de confidentialité** (Developer Portal › General Information). Prépare-les avant : ce que le bot garde, combien de temps, et comment en demander l'effacement. Le gabarit de dashboard (`bsb-nuxt-template`) contient les deux pages à compléter.

## 🛠️ CLI

```sh
npm run cli -- setup          # écrit le .env en posant des questions
npm run cli -- new command    # génère un fichier de commande (dossier, options, choix, flags)
```

## 🧪 Qualité : lint, tests, CI

- **Biome** vérifie le lint et le formatage : `npm run lint`, correction automatique avec `npm run format`.
- **Les tests** utilisent le runner intégré `node:test` (`tests/`). Ils vérifient la correspondance fichier → commande, et que chaque commande de `src/commands` produit des données acceptées par Discord.
- **CI** : `.github/workflows/ci.yml` lance types, lint et tests à chaque push et pull request ; `image.yml` construit et publie ensuite l'image Docker (voir plus haut).

## 🗂️ Structure du projet

```
src/
├── builders/     Builders de commandes/options, boutons et menus avec setAction, embed paginé
├── cli/          CLI de génération
├── client/       Classe DiscordBot (singleton)
├── commands/     Un fichier par commande
├── common/@types Types globaux (ICommandFile, IEvent, IModal…)
├── api/          Client de l'API du projet (attendue au démarrage)
├── config/       Validation du .env, permissions, modules, messages aux utilisateurs
├── events/       Events Discord
├── handlers/     Chargeurs des commandes, events et modals
├── modals/       Un fichier par modal
├── utils/        Chargeur de fichiers, cooldowns, contrôles d'accès, réponses
├── deploy.ts     Script d'enregistrement des commandes (en local)
├── invite.ts     Affiche le lien d'installation
├── proxy.ts      Relais de sortie pour la passerelle (BaseBrick)
└── index.ts      Point d'entrée (intents, arrêt propre)
tests/            Tests et fichiers d'exemple
```

Alias d'import : `@/*`, `@builders/*`, `@client/*`, `@commands/*`, `@events/*`, `@handlers/*`, `@modals/*`, `@utils/*`.

## ⬆️ Passer de la v1 à la v2

Voir [CHANGELOG.md](CHANGELOG.md#upgrading-from-1x) : la liste des changements incompatibles et comment migrer.

## 📄 Licence

[MIT](LICENSE) © SkyDroxy
