import {HydratedWidget} from "./HydratedWidget.tsx";
import {WidgetRoot} from "../widget-root.tsx";
import {createRoot, hydrateRoot} from "react-dom/client";
import type {RuntimeWidgetOptions} from "@reactedge/public-api/WidgetOptions.ts";

export function Widget(options: RuntimeWidgetOptions) {
    const {container, contract, bootstrap, runtime, hydrate = false} = options;
    const props = {contract, bootstrap, runtime};

    if (hydrate) {
        hydrateRoot(container, <HydratedWidget {...props} />);
    } else {
        createRoot(container).render(<WidgetRoot {...props} />);
    }
}
