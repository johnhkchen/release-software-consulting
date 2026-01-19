import { CommandInteraction, SlashCommandBuilder } from 'discord.js';
import { createRandomOrder } from '../services/vendure.js';

export const data = new SlashCommandBuilder()
    .setName('order')
    .setDescription('Order management commands')
    .addSubcommand(subcommand =>
        subcommand
            .setName('random')
            .setDescription('Create a random order with random products')
            .addIntegerOption(option =>
                option.setName('items')
                    .setDescription('Number of items to add')
                    .setMinValue(1)
                    .setMaxValue(10)
            )
    );

export async function execute(interaction: CommandInteraction) {
    if (!interaction.isChatInputCommand()) return;

    if (interaction.options.getSubcommand() === 'random') {
        await interaction.deferReply();

        const items = interaction.options.getInteger('items') || 3;

        try {
            const order = await createRandomOrder(items);
            // @ts-ignore - Order type might be loose or simple
            const total = (order.total / 100).toFixed(2);
            // @ts-ignore
            const currency = order.currency_code.toUpperCase();
            // @ts-ignore
            const id = order.display_id;
            // @ts-ignore
            const itemCount = order.items.length;

            await interaction.editReply(`✅ Order #${id} created with ${itemCount} items.\nTotal: ${total} ${currency}`);
        } catch (error: any) {
            console.error(error);
            await interaction.editReply(`❌ Failed to create order: ${error.message}`);
        }
    }
}
