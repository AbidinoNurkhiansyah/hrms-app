import { useRef, useState } from 'react';

function getXSRFToken(): string {
    const match = document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]+)/);
    return match ? decodeURIComponent(match[1]) : '';
}

/**
 * Verifies the current password against the server on demand.
 * `check` resolves to `true`/`false` when the server answered, and `undefined`
 * when nothing was checked (empty or unchanged value, non-OK response, network error).
 */
export function useCurrentPasswordCheck() {
    const [checking, setChecking] = useState(false);
    const [verified, setVerified] = useState<boolean | null>(null);
    const lastChecked = useRef('');

    function invalidate() {
        setVerified(null);
        lastChecked.current = '';
    }

    async function check(value: string): Promise<boolean | undefined> {
        if (!value) {
            invalidate();
            return undefined;
        }
        if (value === lastChecked.current) return undefined;

        lastChecked.current = value;
        setChecking(true);
        try {
            const res = await fetch('/password/verify', {
                method: 'POST',
                credentials: 'same-origin',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    'X-XSRF-TOKEN': getXSRFToken(),
                },
                body: JSON.stringify({ current_password: value }),
            });
            if (!res.ok) return undefined;

            const data = (await res.json()) as { valid?: boolean };
            const valid = Boolean(data.valid);
            setVerified(valid);
            return valid;
        } catch {
            // Network errors surface when the form is submitted.
            return undefined;
        } finally {
            setChecking(false);
        }
    }

    return { checking, verified, check, invalidate };
}
