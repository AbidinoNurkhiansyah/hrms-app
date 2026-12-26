import { usePage } from '@inertiajs/react';
import type { SharedProps } from '../types/auth';

export function usePageErrors() {
    return (usePage<SharedProps>().props.errors ?? {}) as Record<string, string | undefined>;
}
