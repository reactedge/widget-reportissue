import type {WidgetViewConfig} from "../bootstrap/config/Config.ts";
import {useTranslationState} from "../state/Translation/useTranslationState.ts";

export function ReportHeader({config}: {config: WidgetViewConfig["data"]}) {
    const {t} = useTranslationState();
    return (
        <header className="report-header">
            <h2>{t(config.title)}</h2>
            <p className="report-target">
                <span>{t("Listing concerned")}</span>
                <strong>{config.target.name}</strong>
            </p>
        </header>
    );
}
