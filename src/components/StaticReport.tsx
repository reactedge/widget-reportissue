import type {WidgetViewConfig} from "../bootstrap/config/Config.ts";
import {ReportForm} from "./ReportForm.tsx";
import {ReportHeader} from "./ReportHeader.tsx";
import {useTranslationState} from "../state/Translation/useTranslationState.ts";

export function StaticReport({config}: {config: WidgetViewConfig}) {
    const {t} = useTranslationState();
    return (
        <article className="report-panel">
            <ReportHeader config={config.data} />
            <ReportForm config={config.data} fields={{email: "", reason: "", message: ""}} disabled locked />
            <noscript>{t("Enable JavaScript to complete verification and send your report.")}</noscript>
        </article>
    );
}
