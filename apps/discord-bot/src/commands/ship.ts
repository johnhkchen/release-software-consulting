import { CommandInteraction, SlashCommandBuilder } from 'discord.js';
import { shipOrder } from '../services/vendure.js';

export const data = new SlashCommandBuilder()
    .setName('ship')
    .setDescription('Ship an order')
    .addStringOption(option =>
        option.setName('id')
            .setDescription('The Order Display ID (e.g. 1001) or ID')
            .setRequired(true)
    );

export async function execute(interaction: CommandInteraction) {
    if (!interaction.isChatInputCommand()) return;

    const orderId = interaction.options.getString('id', true);
    await interaction.deferReply();

    try {
        // Remove # if present
        const cleanId = orderId.replace('#', '');

        await shipOrder(cleanId);

        await interaction.editReply(`📦 Fulfillment created for Order #${cleanId}. Tracking number generated.`);
    } catch (error: any) {
        console.error(error);
        await interaction.editReply(`❌ Failed to ship order #${orderId}: ${error.message}`);
    }
}
