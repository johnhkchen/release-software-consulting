import { Client, Events, GatewayIntentBits, Collection } from 'discord.js';
import { config } from './config.js';
import * as pingCommand from './commands/ping.js';
import * as orderCommand from './commands/order.js';
import * as shipCommand from './commands/ship.js';

// Extend Client to include commands
class BotClient extends Client {
    commands: Collection<string, any>;

    constructor() {
        super({ intents: [GatewayIntentBits.Guilds] });
        this.commands = new Collection();
    }
}

const client = new BotClient();


// Load commands
client.commands.set(pingCommand.data.name, pingCommand);
client.commands.set(orderCommand.data.name, orderCommand);
client.commands.set(shipCommand.data.name, shipCommand);

client.once(Events.ClientReady, c => {
    console.log(`Ready! Logged in as ${c.user.tag}`);
});

client.on(Events.InteractionCreate, async interaction => {
    if (!interaction.isChatInputCommand()) return;

    const command = (interaction.client as BotClient).commands.get(interaction.commandName);

    if (!command) {
        console.error(`No command matching ${interaction.commandName} was found.`);
        return;
    }

    try {
        await command.execute(interaction);
    } catch (error) {
        console.error(error);
        if (interaction.replied || interaction.deferred) {
            await interaction.followUp({ content: 'There was an error while executing this command!', ephemeral: true });
        } else {
            await interaction.reply({ content: 'There was an error while executing this command!', ephemeral: true });
        }
    }
});


client.login(config.token);

// S07-007: simple server to receive notifications from n8n
import { createServer } from 'http';

const server = createServer(async (req, res) => {
    // Health check endpoint
    if (req.method === 'GET' && req.url === '/health') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ status: 'ok', service: 'discord-bot' }));
        return;
    }

    if (req.method === 'POST' && req.url === '/webhook/notify') {
        let body = '';
        req.on('data', chunk => {
            body += chunk.toString();
        });
        req.on('end', async () => {
            try {
                const payload = JSON.parse(body);
                const { content, channelId } = payload;

                // Find a suitable channel if not provided
                // Default to #bot-spam for automated notifications
                let targetChannel = null;
                if (channelId) {
                    try {
                        targetChannel = await client.channels.fetch(channelId);
                    } catch {
                        // Not a valid ID or not found, try searching by name
                        // @ts-ignore
                        const guild = client.guilds.cache.first();
                        if (guild) {
                            // @ts-ignore
                            targetChannel = guild.channels.cache.find(c => c.isTextBased() && c.name === channelId);
                        }
                    }
                } else {
                    // @ts-ignore
                    const guild = client.guilds.cache.first();
                    if (guild) {
                        // @ts-ignore - Look for bot-spam first, fall back to general
                        targetChannel = guild.channels.cache.find(c => c.isTextBased() && c.name === 'bot-spam')
                            // @ts-ignore
                            || guild.channels.cache.find(c => c.isTextBased() && c.name.includes('general'));
                    }
                }

                if (targetChannel && targetChannel.isTextBased()) {
                    await (targetChannel as any).send(content);
                    res.writeHead(200, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ success: true }));
                } else {
                    console.warn("No suitable channel found to post notification");
                    res.writeHead(404, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ error: "Channel not found" }));
                }
            } catch (err: any) {
                console.error("Webhook processing error", err);
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: err.message }));
            }
        });
    } else {
        res.writeHead(404);
        res.end();
    }
});

server.listen(config.port, () => {
    console.log(`Bot Webhook Server listening on port ${config.port}`);
});
