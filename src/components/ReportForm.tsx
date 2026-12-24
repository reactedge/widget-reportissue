import type {WidgetViewConfig} from "../bootstrap/config/Config.ts";
import {useTranslationState} from "../state/Translation/useTranslationState.ts";
import type {ReportFields} from "../controller/payload.ts";

type Props = {
    config: WidgetViewConfig["data"];
    fields: ReportFields;
    disabled: boolean;
    locked?: boolean;
    onChange?: (key: keyof ReportFields, value: string) => void;
    onSubmit?: () => void;
};

export function ReportForm({config, fields, disabled, locked, onChange, onSubmit}: Props) {
    const {t} = useTranslationState();
    return (
        <form className="report-form" onSubmit={event => {event.preventDefault(); onSubmit?.();}}>
            <fieldset disabled={locked}>
                <label>{t("What is the issue?")}
                    <select required value={fields.reason} onChange={event => onChange?.("reason", event.target.value)}>
                        <option value="">{t("Select a reason")}</option>
                        {config.reasons.map(reason => <option key={reason.value} value={reason.value}>{t(reason.label)}</option>)}
                    </select>
                </label>
                <label>{t("Describe the issue")}
                    <textarea required rows={4} maxLength={1500} value={fields.message}
                        onChange={event => onChange?.("message", event.target.value)} />
                </label>
                <label>{t("Your email address")}
                    <input type="email" autoComplete="email" required maxLength={254} value={fields.email}
                        onChange={event => onChange?.("email", event.target.value)} />
                </label>
                <button type="submit" disabled={disabled}>{t("Submit report")}</button>
            </fieldset>
        </form>
    );
}
