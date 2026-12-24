import {WIDGET_ID} from "../config/Config.ts";
import {WidgetView} from "../view/WidgetView.tsx";

export function WidgetComponent({contract}: {contract: unknown}) {
    return (
        <section className={`reactedge-${WIDGET_ID}`}>
            <WidgetView contract={contract} />
        </section>
    );
}
