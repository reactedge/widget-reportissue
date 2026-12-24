import { z } from 'zod';

export const SchemaRuntimeConfig = z.object({
    integrations: z.object({
        cloudflare: z.object({
            siteKey: z.string().trim().min(1),
        }),
    }),
});

export type SchemaRuntimeConfig =
    z.infer<typeof SchemaRuntimeConfig>;

export function parseRuntimeConfig(
    input: unknown
): SchemaRuntimeConfig {
    const result = SchemaRuntimeConfig.safeParse(input);
    if (!result.success) {
        throw new VerificationConfigError("Invalid Turnstile configuration", {cause: result.error});
    }
    return result.data;
}

export class VerificationConfigError extends Error {}
