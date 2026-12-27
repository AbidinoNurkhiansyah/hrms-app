import { router, useForm } from '@inertiajs/react';
import { type FormEvent, useState } from 'react';
import ConfirmDialog from '../../../components/ConfirmDialog';
import Modal from '../../../components/Modal';
import StatusBadge from '../../../components/StatusBadge';
import type { EmployeeFamilyItem } from '../types';

const INPUT_CLASS =
    'h-9 w-full rounded border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600';

const GENDER_LABEL: Record<string, string> = {
    male: 'Laki-laki',
    female: 'Perempuan',
    L: 'Laki-laki',
    P: 'Perempuan',
};

interface FamilyFormState {
    name: string;
    relationship: string;
    gender: string;
    date_of_birth: string;
    national_id: string;
    is_dependent: boolean;
}

const EMPTY_FORM: FamilyFormState = {
    name: '',
    relationship: '',
    gender: '',
    date_of_birth: '',
    national_id: '',
    is_dependent: false,
};

function FamilyModal({
    employeeId,
    editing,
    onClose,
}: {
    employeeId: number;
    editing: EmployeeFamilyItem | null;
    onClose: () => void;
}) {
    const form = useForm<FamilyFormState>(
        editing
            ? {
                  name: editing.name,
                  relationship: editing.relationship,
                  gender: editing.gender ?? '',
                  date_of_birth: editing.date_of_birth ?? '',
                  national_id: editing.national_id ?? '',
                  is_dependent: editing.is_dependent,
              }
            : EMPTY_FORM,
    );

    function handleSubmit(e: FormEvent) {
        e.preventDefault();
        form.transform((data) => ({
            name: data.name.trim(),
            relationship: data.relationship.trim(),
            gender: data.gender || null,
            date_of_birth: data.date_of_birth || null,
            national_id: data.national_id.trim() || null,
            is_dependent: data.is_dependent,
        }));

        const options = { preserveScroll: true, onSuccess: onClose };
        if (editing) {
            form.put(`/employees/${employeeId}/families/${editing.id}`, options);
        } else {
            form.post(`/employees/${employeeId}/families`, options);
        }
    }

    return (
        <Modal title={editing ? 'Edit Anggota Keluarga' : 'Tambah Anggota Keluarga'} size="lg" onClose={onClose}>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                        <label htmlFor="fam-name" className="mb-1 block text-xs font-medium text-slate-700">
                            Nama *
                        </label>
                        <input
                            id="fam-name"
                            type="text"
                            required
                            value={form.data.name}
                            onChange={(e) => form.setData('name', e.target.value)}
                            className={INPUT_CLASS}
                        />
                        {form.errors.name && <p className="mt-1 text-xs text-rose-600">{form.errors.name}</p>}
                    </div>

                    <div>
                        <label htmlFor="fam-rel" className="mb-1 block text-xs font-medium text-slate-700">
                            Hubungan *
                        </label>
                        <input
                            id="fam-rel"
                            type="text"
                            required
                            placeholder="Contoh: Suami / Istri / Anak / Orang Tua"
                            value={form.data.relationship}
                            onChange={(e) => form.setData('relationship', e.target.value)}
                            className={INPUT_CLASS}
                        />
                        {form.errors.relationship && (
                            <p className="mt-1 text-xs text-rose-600">{form.errors.relationship}</p>
                        )}
                    </div>

                    <div>
                        <label htmlFor="fam-gender" className="mb-1 block text-xs font-medium text-slate-700">
                            Jenis Kelamin
                        </label>
                        <select
                            id="fam-gender"
                            value={form.data.gender}
                            onChange={(e) => form.setData('gender', e.target.value)}
                            className={INPUT_CLASS}
                        >
                            <option value="">— Pilih —</option>
                            <option value="male">Laki-laki</option>
                            <option value="female">Perempuan</option>
                        </select>
                        {form.errors.gender && <p className="mt-1 text-xs text-rose-600">{form.errors.gender}</p>}
                    </div>

                    <div>
                        <label htmlFor="fam-dob" className="mb-1 block text-xs font-medium text-slate-700">
                            Tanggal Lahir
                        </label>
                        <input
                            id="fam-dob"
                            type="date"
                            value={form.data.date_of_birth}
                            onChange={(e) => form.setData('date_of_birth', e.target.value)}
                            className={INPUT_CLASS}
                        />
                        {form.errors.date_of_birth && (
                            <p className="mt-1 text-xs text-rose-600">{form.errors.date_of_birth}</p>
                        )}
                    </div>

                    <div className="sm:col-span-2">
                        <label htmlFor="fam-nik" className="mb-1 block text-xs font-medium text-slate-700">
                            No. KTP (NIK)
                        </label>
                        <input
                            id="fam-nik"
                            type="text"
                            value={form.data.national_id}
                            onChange={(e) => form.setData('national_id', e.target.value)}
                            className={INPUT_CLASS}
                        />
                        {form.errors.national_id && (
                            <p className="mt-1 text-xs text-rose-600">{form.errors.national_id}</p>
                        )}
                    </div>
                </div>

                <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-slate-700">
                    <input
                        type="checkbox"
                        checked={form.data.is_dependent}
                        onChange={(e) => form.setData('is_dependent', e.target.checked)}
                        className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                    />
                    <span>Masuk tanggungan PTKP / tunjangan</span>
                </label>

                <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={form.processing}
                        className="h-9 cursor-pointer rounded border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-60"
                    >
                        Batal
                    </button>
                    <button
                        type="submit"
                        disabled={form.processing}
                        className="h-9 cursor-pointer rounded bg-blue-600 px-4 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                    >
                        {form.processing ? 'Menyimpan...' : 'Simpan'}
                    </button>
                </div>
            </form>
        </Modal>
    );
}

export function EmployeeFamiliesTable({
    employeeId,
    families,
    canEdit = false,
}: {
    employeeId: number;
    families: EmployeeFamilyItem[];
    canEdit?: boolean;
}) {
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState<EmployeeFamilyItem | null>(null);
    const [deleting, setDeleting] = useState<EmployeeFamilyItem | null>(null);
    const [deleteLoading, setDeleteLoading] = useState(false);

    function openCreate() {
        setEditing(null);
        setModalOpen(true);
    }

    function openEdit(member: EmployeeFamilyItem) {
        setEditing(member);
        setModalOpen(true);
    }

    function confirmDelete() {
        if (!deleting) return;
        setDeleteLoading(true);
        router.delete(`/employees/${employeeId}/families/${deleting.id}`, {
            preserveScroll: true,
            onFinish: () => {
                setDeleteLoading(false);
                setDeleting(null);
            },
        });
    }

    const colCount = canEdit ? 7 : 6;

    return (
        <div className="space-y-3">
            {canEdit && (
                <div className="flex justify-end">
                    <button
                        type="button"
                        onClick={openCreate}
                        className="h-8 cursor-pointer rounded bg-blue-600 px-3 text-xs font-medium text-white hover:bg-blue-700"
                    >
                        + Tambah Keluarga
                    </button>
                </div>
            )}

            <div className="overflow-x-auto rounded-md border border-slate-200 bg-white">
                <table className="w-full border-collapse text-left text-[13px]">
                    <thead>
                        <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-medium uppercase tracking-wider text-slate-500">
                            <th className="px-4 py-2.5">Nama</th>
                            <th className="px-4 py-2.5">Hubungan</th>
                            <th className="px-4 py-2.5">Jenis Kelamin</th>
                            <th className="px-4 py-2.5">Tanggal Lahir</th>
                            <th className="px-4 py-2.5">No. KTP</th>
                            <th className="px-4 py-2.5">Tanggungan</th>
                            {canEdit && <th className="px-4 py-2.5 text-right">Aksi</th>}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {families.length === 0 ? (
                            <tr>
                                <td colSpan={colCount} className="px-4 py-6 text-center text-xs text-slate-400">
                                    Belum ada data keluarga.
                                </td>
                            </tr>
                        ) : (
                            families.map((member) => (
                                <tr key={member.id} className="hover:bg-slate-50">
                                    <td className="px-4 py-2.5 font-medium text-slate-900">{member.name}</td>
                                    <td className="px-4 py-2.5 text-slate-600">{member.relationship}</td>
                                    <td className="px-4 py-2.5 text-xs text-slate-600">
                                        {member.gender ? (GENDER_LABEL[member.gender] ?? member.gender) : '—'}
                                    </td>
                                    <td className="px-4 py-2.5 font-mono text-xs text-slate-600">
                                        {member.date_of_birth ?? '—'}
                                    </td>
                                    <td className="px-4 py-2.5 font-mono text-xs text-slate-600">
                                        {member.national_id ?? '—'}
                                    </td>
                                    <td className="px-4 py-2.5">
                                        <StatusBadge tone={member.is_dependent ? 'success' : 'neutral'}>
                                            {member.is_dependent ? 'Ya' : 'Tidak'}
                                        </StatusBadge>
                                    </td>
                                    {canEdit && (
                                        <td className="px-4 py-2.5 text-right">
                                            <div className="inline-flex gap-1.5">
                                                <button
                                                    type="button"
                                                    onClick={() => openEdit(member)}
                                                    className="cursor-pointer rounded border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => setDeleting(member)}
                                                    className="cursor-pointer rounded border border-rose-200 bg-white px-2.5 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50"
                                                >
                                                    Hapus
                                                </button>
                                            </div>
                                        </td>
                                    )}
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {modalOpen && <FamilyModal employeeId={employeeId} editing={editing} onClose={() => setModalOpen(false)} />}

            <ConfirmDialog
                open={deleting !== null}
                title="Hapus Anggota Keluarga"
                description={
                    <>
                        Hapus data keluarga <strong>{deleting?.name}</strong>?
                    </>
                }
                confirmLabel="Hapus"
                variant="danger"
                loading={deleteLoading}
                onConfirm={confirmDelete}
                onCancel={() => setDeleting(null)}
            />
        </div>
    );
}
