import { z } from 'zod';

const EnvSchema = z.object({
  VITE_BRIDGE_WS_URL: z.string().url().default('ws://127.0.0.1:4820/bridge'),
  VITE_CLOUD_API_URL: z.string().url().default('https://api.rusdirisa.local'),
  VITE_DEFAULT_THEME: z.enum(['ivory-atelier', 'ballroom-nocturne']).default('ivory-atelier'),
  VITE_DEMO_MODE: z
    .string()
    .optional()
    .transform((v) => v !== 'false'),
});

export type AppEnv = z.infer<typeof EnvSchema>;

const rawEnv: Record<string, string | undefined> = {
  VITE_BRIDGE_WS_URL: import.meta.env.VITE_BRIDGE_WS_URL as string | undefined,
  VITE_CLOUD_API_URL: import.meta.env.VITE_CLOUD_API_URL as string | undefined,
  VITE_DEFAULT_THEME: import.meta.env.VITE_DEFAULT_THEME as string | undefined,
  VITE_DEMO_MODE: import.meta.env.VITE_DEMO_MODE as string | undefined,
};

export const appEnv: AppEnv = EnvSchema.parse({
  VITE_BRIDGE_WS_URL: rawEnv.VITE_BRIDGE_WS_URL || undefined,
  VITE_CLOUD_API_URL: rawEnv.VITE_CLOUD_API_URL || undefined,
  VITE_DEFAULT_THEME: rawEnv.VITE_DEFAULT_THEME || undefined,
  VITE_DEMO_MODE: rawEnv.VITE_DEMO_MODE,
});
