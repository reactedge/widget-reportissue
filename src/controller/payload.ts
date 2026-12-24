import type {SchemaWidgetConfig} from "../bootstrap/config/ConfigSchema.ts";

type ReportData = SchemaWidgetConfig["data"];
export type ReportFields = {email: string; reason: string; message: string};
export type ContactPayload = {
    fields: {name: string; email: string; message: string};
    category: string;
    turnstileToken: string;
    origin: string;
};

const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/u;

export function reportMessage(data: ReportData, fields: ReportFields): string {
    const {id, name, type, scope} = data.target;
    return [
        `Listing: ${name}`,
        `Reference: ${scope} / ${type} / ${id}`,
        `Reason: ${fields.reason}`,
        "",
        fields.message.trim(),
    ].join("\n");
}

export function validReport(data: ReportData, fields: ReportFields): boolean {
    return validEmail.test(fields.email.trim())
        && fields.email.trim().length <= 254
        && data.reasons.some(reason => reason.value === fields.reason)
        && fields.message.trim().length > 0
        && new TextEncoder().encode(reportMessage(data, fields)).length <= 2000;
}

export function buildPayload(
    data: ReportData, fields: ReportFields, token: string, origin: string,
): ContactPayload {
    if (!token.trim() || !origin.trim() || !validReport(data, fields)) {
        throw new Error("Invalid report or verification");
    }
    const email = fields.email.trim();
    return {
        fields: {name: email.split("@")[0]!, email, message: reportMessage(data, fields)},
        category: data.category,
        turnstileToken: token,
        origin,
    };
}
