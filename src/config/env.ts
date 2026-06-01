import { z } from 'zod';

// ============================================================================
// Environment Variable Schema
// ============================================================================

const envSchema = z.object({
  EXPO_PUBLIC_API_URL: z
    .string({
      message: 'EXPO_PUBLIC_API_URL is required in your environment.',
    })
    .url(
      'EXPO_PUBLIC_API_URL must be a valid absolute HTTP/HTTPS URL (e.g., https://api.example.com).',
    ),
  EXPO_PUBLIC_APP_ENV: z.enum(['development', 'staging', 'production']).default('development'),
});

let parsedEnv: z.infer<typeof envSchema>;

try {
  parsedEnv = envSchema.parse({
    EXPO_PUBLIC_API_URL: process.env.EXPO_PUBLIC_API_URL,
    EXPO_PUBLIC_APP_ENV: process.env.EXPO_PUBLIC_APP_ENV,
  });
} catch (error: any) {
  const issues = error?.issues || error?.errors;

  if (Array.isArray(issues)) {
    const formattedErrors = issues
      .map((err) => `  - ${err.path.join('.')}: ${err.message}`)
      .join('\n');

    console.warn(
      '⚠️  [Environment Configuration Warn]\n' +
        'Missing or invalid environment variables detected:\n' +
        formattedErrors +
        '\nUsing fallback defaults. Please configure a valid .env file.',
    );
  } else {
    console.warn(
      '⚠️  [Environment Configuration Warn]\n' +
        (error instanceof Error ? error.message : 'Unknown validation issue') +
        '\nUsing fallback defaults.',
    );
  }

  // Fallback defaults for seamless developer onboarding
  parsedEnv = {
    EXPO_PUBLIC_API_URL: process.env.EXPO_PUBLIC_API_URL || 'https://api.example.com',
    EXPO_PUBLIC_APP_ENV: 'development',
  };
}

export const ENV = parsedEnv;
export type EnvConfig = typeof ENV;
