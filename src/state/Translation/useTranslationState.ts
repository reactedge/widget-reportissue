import {useContext} from "react";
import {LocalTranslationStateContext} from "./TranslationState.ts";

export function useTranslationState() {
    const state = useContext(LocalTranslationStateContext);
    if (!state) throw new Error("useTranslationState must be used within TranslationStateProvider");
    return state;
}
