/**
 * Environment variable validation utilities
 */

/**
 * Get Discord webhook URL from environment
 * @throws {Error} If DISCORD_WEBHOOK_URL is not set or invalid
 */
export function getDiscordWebhookUrl(): string {
  const url = process.env.DISCORD_WEBHOOK_URL;

  if (!url) {
    throw new Error('DISCORD_WEBHOOK_URL is not set in environment variables');
  }

  if (!url.startsWith('https://discord.com/api/webhooks/') &&
      !url.startsWith('https://discordapp.com/api/webhooks/')) {
    throw new Error('DISCORD_WEBHOOK_URL must be a valid Discord webhook URL');
  }

  return url;
}

/**
 * Check if Discord webhook is configured
 */
export function isDiscordConfigured(): boolean {
  try {
    getDiscordWebhookUrl();
    return true;
  } catch {
    return false;
  }
}

/**
 * Validate environment variables on startup
 */
export function validateEnv() {
  const warnings: string[] = [];

  if (!isDiscordConfigured()) {
    warnings.push('⚠️  Discord Webhook URL is not configured. Discord integration will not work.');
  }

  if (warnings.length > 0) {
    console.warn('\n' + '='.repeat(60));
    console.warn('Environment Variable Warnings:');
    warnings.forEach(warning => console.warn(warning));
    console.warn('='.repeat(60) + '\n');
  }
}
