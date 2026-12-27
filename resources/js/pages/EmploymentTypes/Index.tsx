import { Head, router } from '@inertiajs/react';
import { useState } from 'react';
import ConfirmDialog from '../../components/ConfirmDialog';
import { EmploymentTypeFormModal, type EmploymentTypeRow, EmploymentTypesTable } from '../../features/employment-types';
import { usePermissions } from '../../hooks/usePermissions';
import AppLayout from '../../layouts/AppLayout';

export default function EmploymentTypesIndex({ employmentTypes }: { employmentTypes: EmploymentTypeRow[] }) {
    const { can } = usePermissions();
    const canManage = can('departments.manage');
    const [formTarget, setFormTarget] = useState<{ item: EmploymentTypeRow | null } | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<EmploymentTypeRow | null>(null);
    const [deleteError, setDeleteError] = useState<string | null>(null);
    const [deleting, setDeleting] = useState(false);

    function confirmDelete() {
        if (!deleteTarget) return;
        setDeleting(true);
        setDeleteError(null);
        router.delete(`/employment-types/${deleteTarget.id}`, {
            preserveState: true,
            preserveScroll: true,
            onSuccess: () => {
                setDeleteTarget(null);
                setDeleteError(null);
            },
            onError: (errors) => {
                setDeleteError(
                    errors.employment_type ?? Object.values(errors)[0] ?? 'Gagal menghapus tipe kepegawaian.',
                );
            },
            onFinish: () => {
                setDeleting(false);
            },
        });
    }

    return (
        <AppLayout title="Employment Types">
            <Head title="Employment Types" />

            <div className="mb-4 flex items-center justify-between gap-3">
                <p className="text-xs text-slate-500">Tipe kepegawaian (tetap, kontrak, probation, magang).</p>
                {canManage && (
                    <button
                        type="button"
                        onClick={() => setFormTarget({ item: null })}
                        className="h-9 cursor-pointer rounded bg-blue-600 px-3.5 text-xs font-medium text-white hover:bg-blue-700"
                    >
                        + Tambah Tipe
                    </button>
                )}
            </div>

            <EmploymentTypesTable
                employmentTypes={employmentTypes}
                canManage={canManage}
                onEdit={(item) => setFormTarget({ item })}
                onDelete={(item) => {
                    setDeleteError(null);
                    setDeleteTarget(item);
                }}
            />

            {formTarget && <EmploymentTypeFormModal item={formTarget.item} onClose={() => setFormTarget(null)} />}

            <ConfirmDialog
                open={deleteTarget !== null}
                title="Hapus Tipe Kepegawaian"
                description={
                    <>
                        Hapus tipe <strong>{deleteTarget?.name}</strong>?
                    </>
                }
                confirmLabel="Hapus"
                variant="danger"
                loading={deleting}
                error={deleteError}
                onConfirm={confirmDelete}
                onCancel={() => {
                    setDeleteTarget(null);
                    setDeleteError(null);
                }}
            />
        </AppLayout>
    );
}
