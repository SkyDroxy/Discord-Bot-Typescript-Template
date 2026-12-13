import { DiscordBot } from '@client/discord.bot';
import { type ClientOptions, GatewayIntentBits } from 'discord.js';

const botOptions: ClientOptions = {
  // Slash commands only need Guilds. Privileged intents (GuildMembers,
  // GuildPresences, MessageContent) must also be enabled in the Developer Portal.
  intents: [GatewayIntentBits.Guilds],
};

const bot = DiscordBot.getInstance(botOptions);

const shutdown = async () => {
  await bot.stop();
  process.exit(0);
};
process.once('SIGINT', shutdown);
process.once('SIGTERM', shutdown);

bot.start().catch(async (error) => {
  bot.logger.error(error);
  await bot.destroy();
  process.exitCode = 1;
});
