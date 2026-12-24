import {useId} from "react";
import type {ResolvedWidgetConfig} from "../bootstrap/config/Config.ts";
import {useReportController} from "../controller/useReportController.ts";
import {useTranslationState} from "../state/Translation/useTranslationState.ts";
import {ReportForm} from "./ReportForm.tsx";
import {ReportHeader} from "./ReportHeader.tsx";
import {Turnstile} from "../security/Turnstile.tsx";

export function WidgetReportIssue({config}: {config: ResolvedWidgetConfig}) {
    const {t} = useTranslationState();
    const containerId = `reportissue-turnstile-${useId()}`;
    const {fields, status, disabled, update, submit, setToken} = useReportController(config);
    const sending = status === "loading";
    return (
        <article className="report-panel">
            <ReportHeader config={config.data} />
            {status === "success" ? <p role="status">{t("Thank you. Your report has been accepted for review.")}</p> : (
                <>
                    <ReportForm config={config.data} fields={fields} disabled={disabled} locked={sending}
                        onChange={update} onSubmit={() => {void submit();}} />
                    {sending && <p role="status">{t("Sending…")}</p>}
                    {status === "error" && <p role="alert">{t("Unable to send your report. Please verify and try again.")}</p>}
                    {!sending && <Turnstile siteKey={config.integrations.cloudflare.siteKey}
                        containerId={containerId} onToken={setToken} />}
                </>
            )}
        </article>
    );
}
