import { usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import type { SharedProps } from '../../../types/auth';
import type { CreatedSecret } from '../types';

function parseCreatedSecret(raw: unknown): CreatedSecret | null {
    if (!raw || typeof raw !== 'object') return null;
    const obj = raw as Record<string, unknown>;
    if (typeof obj.name === 'string' && typeof obj.client_id === 'string' && typeof obj.secret === 'string') {
        return { name: obj.name, client_id: obj.client_id, secret: obj.secret };
    }
    return null;
}

export function useCreatedSecret() {
    const flashSecret = parseCreatedSecret(usePage<SharedProps>().flash?.createdSecret);
    const [secret, setSecret] = useState<CreatedSecret | null>(flashSecret);

    useEffect(() => {
        if (flashSecret) setSecret(flashSecret);
    }, [flashSecret?.client_id, flashSecret?.secret]);

    return { secret, dismiss: () => setSecret(null) };
}
