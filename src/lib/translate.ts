import type {WidgetViewConfig} from "../bootstrap/config/Config.ts";

export type Translator = (text: string) => string;

export function createTranslator(translations: WidgetViewConfig["translations"]): Translator {
    return text => Object.hasOwn(translations, text) ? translations[text] ?? text : text;
}
