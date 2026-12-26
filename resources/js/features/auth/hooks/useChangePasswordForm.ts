import { router, useForm } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { usePageErrors } from '../../../hooks/usePageErrors';
import { useCurrentPasswordCheck } from './useCurrentPasswordCheck';

const WRONG_CURRENT = 'Password saat ini tidak sesuai.';
const CONFIRMATION_MISMATCH = 'Konfirmasi password tidak cocok dengan password baru.';

interface Options {
    open: boolean;
    required: boolean;
    onClose?: () => void;
}

export function useChangePasswordForm({ open, required, onClose }: Options) {
    const [confirmOpen, setConfirmOpen] = useState(false);
    const currentCheck = useCurrentPasswordCheck();
    const pageErrors = usePageErrors();

    const form = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const errors = {
        currentPassword: form.errors.current_password ?? pageErrors.current_password,
        password: form.errors.password ?? pageErrors.password,
        confirmation: form.errors.password_confirmation ?? pageErrors.password_confirmation,
    };

    const canDismiss = !required && !form.processing && !confirmOpen;

    useEffect(() => {
        if (!open || !canDismiss || !onClose) return;
        function onKeyDown(e: KeyboardEvent) {
            if (e.key === 'Escape') onClose?.();
        }
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [open, canDismiss, onClose]);

    function changeCurrentPassword(value: string) {
        form.setData('current_password', value);
        currentCheck.invalidate();
        if (form.errors.current_password) form.clearErrors('current_password');
    }

    async function verifyCurrentPassword() {
        const valid = await currentCheck.check(form.data.current_password);
        if (valid === undefined) return;

        if (valid) {
            form.clearErrors('current_password');
        } else {
            form.setError('current_password', WRONG_CURRENT);
        }
    }

    function submit(e: React.FormEvent) {
        e.preventDefault();
        if (currentCheck.verified === false) {
            form.setError('current_password', WRONG_CURRENT);
            return;
        }

        form.clearErrors();

        if (form.data.password !== form.data.password_confirmation) {
            form.setError('password_confirmation', CONFIRMATION_MISMATCH);
            return;
        }

        setConfirmOpen(true);
    }

    function confirmSave() {
        form.post('/password/change', {
            replace: required,
            onSuccess: () => {
                setConfirmOpen(false);
                form.reset();
                onClose?.();
            },
            onError: () => setConfirmOpen(false),
        });
    }

    return {
        form,
        errors,
        currentCheck,
        canDismiss,
        confirmOpen,
        closeConfirm: () => setConfirmOpen(false),
        changeCurrentPassword,
        verifyCurrentPassword,
        submit,
        confirmSave,
        logout: () => router.post('/logout'),
    };
}
