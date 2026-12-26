import { useForm } from '@inertiajs/react';
import Modal from '../../../components/Modal';
import PasswordInput from '../../../components/PasswordInput';
import type { RoleOption, UserRow } from '../types';

interface UserFormModalProps {
    user: UserRow | null;
    roles: RoleOption[];
    onClose: () => void;
}

const INPUT_CLASS =
    'h-9 w-full rounded border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600';
const CHECKBOX_CLASS = 'h-3.5 w-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-600';

export default function UserFormModal({ user, roles, onClose }: UserFormModalProps) {
    const form = useForm({
        name: user?.name ?? '',
        email: user?.email ?? '',
        password: '',
        role_ids: user ? user.roles.map((r) => r.id) : roles[0] ? [roles[0].id] : [],
        is_active: user?.is_active ?? true,
        must_change_password: user?.must_change_password ?? true,
    });

    function toggleRole(id: number) {
        const exists = form.data.role_ids.includes(id);
        form.setData('role_ids', exists ? form.data.role_ids.filter((r) => r !== id) : [...form.data.role_ids, id]);
    }

    function submit(e: React.FormEvent) {
        e.preventDefault();
        const options = { preserveState: true, preserveScroll: true, onSuccess: onClose };
        if (user) {
            form.put(`/users/${user.id}`, options);
        } else {
            form.post('/users', options);
        }
    }

    const formError = form.errors.role_ids ?? form.errors.is_active;

    return (
        <Modal title={user ? 'Edit User' : 'Tambah User'} onClose={onClose}>
            <form onSubmit={submit} className="space-y-3.5">
                {formError && (
                    <div
                        role="alert"
                        className="rounded border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700"
                    >
                        {formError}
                    </div>
                )}

                <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">Nama</label>
                    <input
                        type="text"
                        required
                        value={form.data.name}
                        onChange={(e) => form.setData('name', e.target.value)}
                        className={INPUT_CLASS}
                    />
                    {form.errors.name && <p className="mt-1 text-xs text-rose-600">{form.errors.name}</p>}
                </div>

                <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">Email</label>
                    <input
                        type="email"
                        required
                        value={form.data.email}
                        onChange={(e) => form.setData('email', e.target.value)}
                        className={INPUT_CLASS}
                    />
                    {form.errors.email && <p className="mt-1 text-xs text-rose-600">{form.errors.email}</p>}
                </div>

                <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">
                        Password{' '}
                        {user && <span className="font-normal text-slate-400">(kosongkan jika tidak diubah)</span>}
                    </label>
                    <PasswordInput
                        required={!user}
                        minLength={8}
                        value={form.data.password}
                        onChange={(e) => form.setData('password', e.target.value)}
                    />
                    {form.errors.password && <p className="mt-1 text-xs text-rose-600">{form.errors.password}</p>}
                </div>

                <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-700">Roles</label>
                    <div className="grid grid-cols-2 gap-1.5 rounded border border-slate-200 bg-slate-50 p-2.5">
                        {roles.map((r) => (
                            <label key={r.id} className="flex cursor-pointer items-center gap-2 text-xs text-slate-700">
                                <input
                                    type="checkbox"
                                    checked={form.data.role_ids.includes(r.id)}
                                    onChange={() => toggleRole(r.id)}
                                    className={CHECKBOX_CLASS}
                                />
                                <span>{r.name}</span>
                            </label>
                        ))}
                    </div>
                    {form.errors.role_ids && <p className="mt-1 text-xs text-rose-600">{form.errors.role_ids}</p>}
                </div>

                <div className="flex flex-col gap-2 pt-1">
                    <div>
                        <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-700">
                            <input
                                type="checkbox"
                                checked={form.data.is_active}
                                onChange={(e) => form.setData('is_active', e.target.checked)}
                                className={CHECKBOX_CLASS}
                            />
                            Akun aktif
                        </label>
                        {form.errors.is_active && <p className="mt-1 text-xs text-rose-600">{form.errors.is_active}</p>}
                    </div>
                    <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-700">
                        <input
                            type="checkbox"
                            checked={form.data.must_change_password}
                            onChange={(e) => form.setData('must_change_password', e.target.checked)}
                            className={CHECKBOX_CLASS}
                        />
                        Wajib ganti password saat login berikutnya
                    </label>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                    <button
                        type="button"
                        onClick={onClose}
                        className="h-9 cursor-pointer rounded border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-100"
                    >
                        Batal
                    </button>
                    <button
                        type="submit"
                        disabled={form.processing}
                        className="h-9 cursor-pointer rounded bg-blue-600 px-4 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-60"
                    >
                        {form.processing ? 'Menyimpan...' : 'Simpan'}
                    </button>
                </div>
            </form>
        </Modal>
    );
}
