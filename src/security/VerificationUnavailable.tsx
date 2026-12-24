import {useTranslationState} from "../state/Translation/useTranslationState.ts";

export function VerificationUnavailable() {
    const {t} = useTranslationState();
    return <p role="alert">{t("Verification is unavailable. Please try again later.")}</p>;
}
