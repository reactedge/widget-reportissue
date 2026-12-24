import {TranslationStateProvider} from "../state/Translation/TranslationStateProvider.tsx";
import {VerificationUnavailable} from "../security/VerificationUnavailable.tsx";
import {readPreviewConfig, readWidgetConfig} from "./config/Config.ts";
import {VerificationConfigError} from "./config/ConfigSchemaRuntime.ts";
import {StaticReport} from "../components/StaticReport.tsx";
import {WidgetReportIssue} from "../components/WidgetReportIssue.tsx";
import {useActivityContext} from "../activity/Context/useActivityContext.ts";

type Props = {
    contract: unknown;
    bootstrap: unknown;
    runtime: unknown;
};

export default function WidgetWrapper({contract, bootstrap, runtime}: Props) {
    const activity = useActivityContext();

    let config;
    try {
        config = readWidgetConfig(contract, runtime, bootstrap, activity);
    } catch (error) {
        if (!(error instanceof VerificationConfigError)) throw error;
        config = readPreviewConfig(contract);
    }

    return (
        <TranslationStateProvider translations={config.translations}>
            {config.integrations ? <WidgetReportIssue config={config} /> : <StaticReport config={config} />}
            {!config.integrations && <VerificationUnavailable />}
        </TranslationStateProvider>
    );
}
