import {VerificationUnavailable} from "./VerificationUnavailable.tsx";
import {useEffect, useState} from "react";
import {ensureTurnstileLoaded} from "./turnstileService.ts";

type TurnstileProps = {
    siteKey: string;
    onToken: (token: string | null) => void;
    containerId: string;
};

export function Turnstile({siteKey, onToken, containerId}: TurnstileProps) {
    const [unavailable, setUnavailable] = useState(false);

    useEffect(() => {
        let cancelled = false;
        let widgetId: string | undefined;

        function update(token: string | null, failed = false) {
            if (cancelled) return;
            onToken(token);
            setUnavailable(failed);
        }

        update(null);
        ensureTurnstileLoaded().then(() => {
            if (cancelled) return;
            const container = document.getElementById(containerId);
            if (!container || !window.turnstile) {
                update(null, true);
                return;
            }
            widgetId = window.turnstile.render(container, {
                sitekey: siteKey,
                callback: token => update(token),
                "expired-callback": () => update(null),
                "error-callback": () => update(null, true),
            });
        }).catch(() => update(null, true));

        return () => {
            cancelled = true;
            if (widgetId !== undefined) window.turnstile?.remove(widgetId);
        };
    }, [siteKey, containerId, onToken]);

    return (
        <section className="report-verification">
            <section id={containerId} />
            {unavailable && <VerificationUnavailable />}
        </section>
    );
}
