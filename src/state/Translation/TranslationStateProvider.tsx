import {type ReactNode, useMemo} from "react";
import type {WidgetViewConfig} from "../../bootstrap/config/Config.ts";
import {createTranslator} from "../../lib/translate.ts";
import {LocalTranslationStateContext} from "./TranslationState.ts";

type Props = {
    children: ReactNode;
    translations: WidgetViewConfig["translations"];
};

export function TranslationStateProvider({children, translations}: Props) {
    const state = useMemo(() => ({t: createTranslator(translations)}), [translations]);
    return (
        <LocalTranslationStateContext.Provider value={state}>
            {children}
        </LocalTranslationStateContext.Provider>
    );
}
