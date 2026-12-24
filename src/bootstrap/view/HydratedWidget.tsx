import {type ComponentProps, useSyncExternalStore} from "react";
import {WidgetComponent} from "../ssr/WidgetComponent.tsx";
import {WidgetRoot} from "../widget-root.tsx";

const subscribe = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;

export function HydratedWidget(props: ComponentProps<typeof WidgetRoot>) {
    // Match the disabled SSR form during hydration before mounting the interactive form.
    const hydrated = useSyncExternalStore(subscribe, clientSnapshot, serverSnapshot);
    return hydrated ? <WidgetRoot {...props} /> : <WidgetComponent contract={props.contract} />;
}
