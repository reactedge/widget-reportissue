import {useRef, useState} from "react";
import type {ResolvedWidgetConfig} from "../bootstrap/config/Config.ts";
import {useActivityContext} from "../activity/Context/useActivityContext.ts";
import {buildPayload, validReport, type ReportFields} from "./payload.ts";

type Status = "idle" | "loading" | "error" | "success";
export const emptyFields: ReportFields = {email: "", reason: "", message: ""};

export function useReportController(config: ResolvedWidgetConfig) {
    const [fields, setFields] = useState<ReportFields>(emptyFields);
    const [status, setStatus] = useState<Status>("idle");
    const [token, setToken] = useState<string | null>(null);
    const submitting = useRef(false);
    const activity = useActivityContext();
    const disabled = status === "loading" || !token || !validReport(config.data, fields);

    function update(key: keyof ReportFields, value: string) {
        setFields(previous => ({...previous, [key]: value}));
    }

    async function submit() {
        if (disabled || submitting.current || !token) return;
        const payload = buildPayload(config.data, fields, token, window.location.hostname);
        submitting.current = true;
        setToken(null);
        setStatus("loading");
        try {
            const response = await fetch(config.data.endpoint, {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify(payload),
                credentials: "omit",
                redirect: "error",
            });
            if (!response.ok) throw new Error("Report submission rejected");
            setStatus("success");
        } catch {
            activity.log("submit", "Report submission failed", null, "error");
            setStatus("error");
        } finally {
            submitting.current = false;
        }
    }

    return {fields, status, disabled, update, submit, setToken};
}
