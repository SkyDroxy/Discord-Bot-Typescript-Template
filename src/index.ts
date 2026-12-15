// First: routes the Discord gateway through the egress proxy when there is one (BaseBrick).
import './proxy';
import { DiscordBot } from '@client/discord.bot';
import { type ClientOptions, GatewayIntentBits } from 'discord.js';

const botOptions: ClientOptions = {
  // Slash commands only need Guilds. Add an intent only for a feature that needs it
  // (README, "Intents"). Privileged ones (GuildMembers, GuildPresences, MessageContent) must
  // also be enabled in the Developer Portal, Bot tab.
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
  if (error?.code === 'DisallowedIntents') {
    bot.logger.error(
      'Discord refused a privileged intent (close code 4014). Enable it in the Developer Portal, Bot tab, "Privileged Gateway Intents" (Server Members, Presence or Message Content), or remove it from src/index.ts.',
    );
  } else bot.logger.error(error);
  await bot.destroy();
  process.exitCode = 1;
});
