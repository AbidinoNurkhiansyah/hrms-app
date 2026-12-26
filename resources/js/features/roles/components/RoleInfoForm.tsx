import { useForm } from '@inertiajs/react';
import type { Role } from '../types';

interface RoleInfoFormProps {
    role: Role;
}

export default function RoleInfoForm({ role }: RoleInfoFormProps) {
    const isAdminRole = role.name === 'admin';
    const form = useForm({
        name: role.name,
        description: role.description ?? '',
    });

    function submit(e: React.FormEvent) {
        e.preventDefault();
        form.put(`/roles/${role.id}`, { preserveState: true, preserveScroll: true });
    }

    return (
        <section className="rounded-md border border-slate-200 bg-white p-5">
            <div className="mb-4">
                <h2 className="text-sm font-semibold text-slate-900">Informasi Role</h2>
                <p className="mt-0.5 text-xs text-slate-500">Ubah nama dan deskripsi role.</p>
            </div>

            <form onSubmit={submit} className="grid grid-cols-1 gap-4 md:grid-cols-12">
                <div className="md:col-span-4">
                    <label htmlFor="role_name" className="mb-1 block text-xs font-medium text-slate-700">
                        Nama Role
                    </label>
                    <input
                        id="role_name"
                        type="text"
                        required
                        disabled={isAdminRole}
                        value={form.data.name}
                        onChange={(e) => form.setData('name', e.target.value)}
                        className="h-9 w-full rounded border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600 disabled:bg-slate-50 disabled:text-slate-500"
                    />
                    {form.errors.name && <p className="mt-1 text-xs text-rose-600">{form.errors.name}</p>}
                </div>

                <div className="md:col-span-6">
                    <label htmlFor="role_description" className="mb-1 block text-xs font-medium text-slate-700">
                        Deskripsi
                    </label>
                    <input
                        id="role_description"
                        type="text"
                        value={form.data.description}
                        onChange={(e) => form.setData('description', e.target.value)}
                        className="h-9 w-full rounded border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
                    />
                    {form.errors.description && <p className="mt-1 text-xs text-rose-600">{form.errors.description}</p>}
                </div>

                <div className="flex items-end md:col-span-2">
                    <button
                        type="submit"
                        disabled={form.processing}
                        className="h-9 w-full cursor-pointer rounded bg-blue-600 px-4 text-xs font-medium text-white transition-colors duration-100 hover:bg-blue-700 disabled:opacity-60"
                    >
                        {form.processing ? 'Menyimpan...' : 'Simpan Info'}
                    </button>
                </div>
            </form>
        </section>
    );
}
