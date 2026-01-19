import { REST, Routes } from 'discord.js';
import { config } from './config.js';
import * as pingCommand from './commands/ping.js';
import * as orderCommand from './commands/order.js';
import * as shipCommand from './commands/ship.js';

const commands = [
    pingCommand.data.toJSON(),
    orderCommand.data.toJSON(),
    shipCommand.data.toJSON(),
];

const rest = new REST().setToken(config.token);

(async () => {
    try {
        console.log(`Started refreshing ${commands.length} application (/) commands.`);

        // The put method is used to fully refresh all commands in the guild with the current set
        // For global commands, use Routes.applicationCommands(config.appId)
        // Note: Global commands take longer to update.
        await rest.put(
            Routes.applicationCommands(config.appId),
            { body: commands },
        );

        console.log(`Successfully reloaded ${commands.length} application (/) commands.`);
    } catch (error) {
        console.error(error);
    }
})();
