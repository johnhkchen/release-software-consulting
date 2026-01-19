// dotenv removed in favor of runtime injection

if (!process.env.DISCORD_TOKEN) {
    throw new Error('DISCORD_TOKEN is missing');
}

if (!process.env.DISCORD_APP_ID) {
    throw new Error('DISCORD_APP_ID is missing');
}

export const config = {
    token: process.env.DISCORD_TOKEN,
    appId: process.env.DISCORD_APP_ID,
    // Discord bot webhook server port (default 3002 to avoid Vendure conflict on 3000)
    port: parseInt(process.env.DISCORD_BOT_PORT || '3002', 10),
    // Vendure API endpoints
    vendureUrl: process.env.VENDURE_API_URL || 'http://localhost:3000',
    vendureShopApi: process.env.VENDURE_SHOP_API || 'http://localhost:3000/shop-api',
    vendureAdminApi: process.env.VENDURE_ADMIN_API || 'http://localhost:3000/admin-api',
    // Admin credentials for order fulfillment
    vendureAdminUsername: process.env.VENDURE_ADMIN_USERNAME || 'superadmin',
    vendureAdminPassword: process.env.VENDURE_ADMIN_PASSWORD || 'superadmin',
};
