import {renderToString} from "react-dom/server";
import {WidgetComponent} from "./WidgetComponent.tsx";

export const renderHtml: (config: unknown, runtime?: unknown, bootstrap?: unknown) => string = (config) => {
    return renderToString(<WidgetComponent contract={config} />);
};

export {buildBootstrap, loadRuntime} from "./bootstrap";
