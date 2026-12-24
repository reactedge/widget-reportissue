import {TranslationStateProvider} from "../../state/Translation/TranslationStateProvider.tsx";
import {readPreviewConfig} from "../config/Config.ts";
import {StaticReport} from "../../components/StaticReport.tsx";

export function WidgetView({contract}: {contract: unknown}) {
    const config = readPreviewConfig(contract);
    return (
        <TranslationStateProvider translations={config.translations}>
            <StaticReport config={config} />
        </TranslationStateProvider>
    );
}
