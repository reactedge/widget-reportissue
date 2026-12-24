import {z} from "zod";

const singleLine = z.string().trim().min(1).max(200).regex(/^[^\p{Cc}\p{Zl}\p{Zp}]+$/u);

export const ReportTargetSchema = z.object({
    id: singleLine,
    name: singleLine,
    type: singleLine,
    scope: singleLine,
}).strict();

const reasonSchema = z.object({value: singleLine, label: singleLine}).strict();

const endpointSchema = z.string().trim().min(1).refine(value => {
    if (/[\p{Cc}\s\\]/u.test(value)) return false;
    if (value.startsWith("/") && !value.startsWith("//")) return true;
    try {
        const url = new URL(value);
        return url.protocol === "https:" && !url.username && !url.password;
    } catch {
        return false;
    }
}, "Expected HTTPS or a root-relative endpoint");

export const WidgetDataConfigSchema = z.object({
    title: z.string().trim().min(1).default("Report an issue"),
    target: ReportTargetSchema,
    endpoint: endpointSchema,
    category: singleLine.default("report an issue"),
    reasons: z.array(reasonSchema).min(1).max(20).refine(
        reasons => new Set(reasons.map(reason => reason.value)).size === reasons.length,
        "Report reasons must be unique",
    ),
}).strict();

export const WidgetConfigSchema = z.object({
    data: WidgetDataConfigSchema,
    integration: z.object({requires: z.tuple([z.literal("cloudflare")])}).strict(),
    translations: z.record(z.string(), z.string()).default({}),
}).strict();

export type SchemaWidgetConfig = z.infer<typeof WidgetConfigSchema>;

export function parseConfig(input: unknown): SchemaWidgetConfig {
    return WidgetConfigSchema.parse(input);
}
