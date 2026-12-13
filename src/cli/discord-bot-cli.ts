#!/usr/bin/env node

import * as fs from 'node:fs';
import * as path from 'node:path';
import { Command } from 'commander';
import inquirer from 'inquirer';

const program = new Command();

program
  .name('discord-bot-cli')
  .description('CLI to create commands and other stuffs for the discord bot')
  .version('2.0.0');

// Command to generate a new command
program
  .command('new command')
  .description('Generate a new command')
  .action(async () => {
    const commandsDir = path.resolve(__dirname, '../../src/commands');
    const getFolders = (dir: string): string[] => {
      return fs
        .readdirSync(dir)
        .filter((file) => fs.statSync(path.join(dir, file)).isDirectory());
    };

    const folders = getFolders(commandsDir);

    const answers = await inquirer.prompt([
      {
        type: 'select',
        name: 'folder',
        message: 'Choose the folder for the new command:',
        choices: [...folders, 'Create new folder'],
      },
      {
        type: 'input',
        name: 'newFolder',
        message: 'Enter the name of the new folder:',
        when: (answers) => answers.folder === 'Create new folder',
      },
      {
        type: 'input',
        name: 'name',
        message: 'Enter the command name:',
      },
      {
        type: 'input',
        name: 'description',
        message: 'Enter the command description:',
      },
      {
        type: 'confirm',
        name: 'developer',
        message: 'Is this a developer command?',
        default: false,
      },
      {
        type: 'checkbox',
        name: 'flags',
        message: 'Select the flags for the command:',
        // Only these flags are accepted when replying to an interaction
        choices: [
          { name: 'Ephemeral', value: 'MessageFlags.Ephemeral' },
          { name: 'SuppressEmbeds', value: 'MessageFlags.SuppressEmbeds' },
          {
            name: 'SuppressNotifications',
            value: 'MessageFlags.SuppressNotifications',
          },
          { name: 'IsComponentsV2', value: 'MessageFlags.IsComponentsV2' },
        ],
      },
      {
        type: 'confirm',
        name: 'addOptions',
        message: 'Do you want to add options?',
        default: false,
      },
    ]);

    const options = [];
    while (answers.addOptions) {
      const option = await inquirer.prompt([
        {
          type: 'input',
          name: 'name',
          message: 'Enter the option name:',
        },
        {
          type: 'input',
          name: 'description',
          message: 'Enter the option description:',
        },
        {
          type: 'confirm',
          name: 'required',
          message: 'Is this option required?',
          default: false,
        },
        {
          type: 'select',
          name: 'type',
          message: 'Choose the option type:',
          choices: [
            { name: 'String', value: 'String' },
            { name: 'Integer', value: 'Integer' },
            { name: 'Boolean', value: 'Boolean' },
            { name: 'User', value: 'User' },
            { name: 'Channel', value: 'Channel' },
            { name: 'Role', value: 'Role' },
            { name: 'Mentionable', value: 'Mentionable' },
            { name: 'Number', value: 'Number' },
            { name: 'Attachment', value: 'Attachment' },
          ],
        },
        {
          type: 'confirm',
          name: 'addChoice',
          message: 'Do you want to add choices?',
          default: false,
          when: (option) =>
            ['String', 'Integer', 'Number'].includes(option.type),
        },
      ]);

      const choices = [];
      while (option.addChoice) {
        const choice = await inquirer.prompt([
          {
            type: 'input',
            name: 'name',
            message: 'Enter the choice name:',
          },
          {
            type: 'input',
            name: 'value',
            message: 'Enter the choice value:',
          },
          {
            type: 'confirm',
            name: 'addChoice',
            message: 'Do you want to add another choice?',
            default: false,
          },
        ]);
        choices.push(choice);
        option.addChoice = choice.addChoice;
      }

      options.push({ ...option, choices });
      const { addOptions } = await inquirer.prompt([
        {
          type: 'confirm',
          name: 'addOptions',
          message: 'Do you want to add another option?',
          default: false,
        },
      ]);
      answers.addOptions = addOptions;
    }

    const folderPath = answers.newFolder
      ? path.join(commandsDir, answers.newFolder)
      : path.join(commandsDir, answers.folder);
    if (answers.newFolder && !fs.existsSync(folderPath)) {
      fs.mkdirSync(folderPath);
    }

    const commandFileName = answers.name.replace(/ /g, '-').toLowerCase();
    const commandFilePath = path.join(folderPath, `${commandFileName}.ts`);
    const commandFileContent = `
import { ApplicationCommandOptionType, ChatInputCommandInteraction, MessageFlags } from 'discord.js';
import { OptionBuilder } from '@/builders/option.builder';
import { DiscordBot } from '@client/discord.bot';

export const command: ICommandFile = {
  name: ${JSON.stringify(answers.name)},
  description: ${JSON.stringify(answers.description)},
  options: [
    ${options
      .map(
        (opt) => `
    new OptionBuilder()
      .setName(${JSON.stringify(opt.name)})
      .setDescription(${JSON.stringify(opt.description)})
      .setRequired(${opt.required})
      .setType(ApplicationCommandOptionType.${opt.type})
      ${opt.choices
        .map(
          (choice) => `
      .addChoice({
        name: ${JSON.stringify(choice.name)},
        value: ${['Integer', 'Number'].includes(opt.type) ? Number(choice.value) : JSON.stringify(choice.value)},
      })`,
        )
        .join('')}
      .build()`,
      )
      .join(',')}
  ],
  developer: ${answers.developer},
  ${answers.flags.length > 0 ? `flags: ${answers.flags.join(' | ')},` : ''}
  execute: async function (
    bot: DiscordBot,
    interaction: ChatInputCommandInteraction,
    args: IInteractionArg[],
  ): Promise<void> {
    await interaction.reply({ content: 'Command executed!', flags: command.flags });
  },
};
`;

    fs.writeFileSync(commandFilePath, commandFileContent.trim());
    console.log(`Command file created at ${commandFilePath}`);
  });

// Command to setup the bot
program
  .command('setup')
  .description('Setup the bot with your Discord ID and bot token')
  .action(async () => {
    const answers = await inquirer.prompt([
      {
        type: 'input',
        name: 'discordId',
        message: 'Enter your Discord ID:',
      },
      {
        type: 'input',
        name: 'botToken',
        message: 'Enter your Discord bot token:',
      },
    ]);

    const envPath = path.resolve(__dirname, '../../.env');

    const envContent = `BOT_TOKEN="${answers.botToken}"
DEVS_ID="${answers.discordId}"\n`;

    fs.writeFileSync(envPath, envContent);
    console.log(`Configuration saved to ${envPath}`);
  });

program.parse(process.argv);
