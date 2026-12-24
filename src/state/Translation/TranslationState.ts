import {createContext} from "react";
import type {Translator} from "../../lib/translate.ts";

export const LocalTranslationStateContext = createContext<{t: Translator} | undefined>(undefined);
