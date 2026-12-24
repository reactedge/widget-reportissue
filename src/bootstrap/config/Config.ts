import type {WidgetActivity} from "@reactedge/framework/activity";
import {parseConfig, type SchemaWidgetConfig} from "./ConfigSchema.ts";
import {parseRuntimeConfig, type SchemaRuntimeConfig} from "./ConfigSchemaRuntime.ts";

export const WIDGET_ID = "reportissue";

export type PreviewWidgetConfig = Readonly<SchemaWidgetConfig & {integrations?: never}>;
export type ResolvedWidgetConfig = Readonly<SchemaWidgetConfig & SchemaRuntimeConfig>;
export type WidgetViewConfig = PreviewWidgetConfig | ResolvedWidgetConfig;

export function readPreviewConfig(contract: unknown): PreviewWidgetConfig {
    return Object.freeze(parseConfig(contract));
}

export function readWidgetConfig(
    contract: unknown,
    runtime: unknown,
    _bootstrap: unknown,
    activity?: WidgetActivity
): ResolvedWidgetConfig {
    try {
        const widget = parseConfig(contract);
        const {integrations} = parseRuntimeConfig(runtime);
        const resolved = Object.freeze({...widget, integrations});
        activity?.log("bootstrap", "Config resolved", {widget: WIDGET_ID});
        return resolved;
    } catch (error) {
        activity?.log("bootstrap", "Invalid contract or runtime", undefined, "error");
        throw error;
    }
}
