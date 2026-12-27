import { Head, router } from '@inertiajs/react';
import { useState } from 'react';
import ConfirmDialog from '../../components/ConfirmDialog';
import { DepartmentFormModal, type DepartmentRow, DepartmentsTable } from '../../features/departments';
import { usePermissions } from '../../hooks/usePermissions';
import AppLayout from '../../layouts/AppLayout';

export default function DepartmentsIndex({ departments }: { departments: DepartmentRow[] }) {
    const { can } = usePermissions();
    const canManage = can('departments.manage');
    const [formTarget, setFormTarget] = useState<{ item: DepartmentRow | null } | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<DepartmentRow | null>(null);
    const [deleteError, setDeleteError] = useState<string | null>(null);
    const [deleting, setDeleting] = useState(false);

    function confirmDelete() {
        if (!deleteTarget) return;
        setDeleting(true);
        setDeleteError(null);
        router.delete(`/departments/${deleteTarget.id}`, {
            preserveState: true,
            preserveScroll: true,
            onSuccess: () => {
                setDeleteTarget(null);
                setDeleteError(null);
            },
            onError: (errors) => {
                setDeleteError(errors.department ?? Object.values(errors)[0] ?? 'Gagal menghapus departemen.');
            },
            onFinish: () => {
                setDeleting(false);
            },
        });
    }

    return (
        <AppLayout title="Departments">
            <Head title="Departments" />

            <div className="mb-4 flex items-center justify-between gap-3">
                <p className="text-xs text-slate-500">Struktur hierarki departemen perusahaan.</p>
                {canManage && (
                    <button
                        type="button"
                        onClick={() => setFormTarget({ item: null })}
                        className="h-9 cursor-pointer rounded bg-blue-600 px-3.5 text-xs font-medium text-white hover:bg-blue-700"
                    >
                        + Tambah Departemen
                    </button>
                )}
            </div>

            <DepartmentsTable
                departments={departments}
                canManage={canManage}
                onEdit={(item) => setFormTarget({ item })}
                onDelete={(item) => {
                    setDeleteError(null);
                    setDeleteTarget(item);
                }}
            />

            {formTarget && (
                <DepartmentFormModal
                    item={formTarget.item}
                    departments={departments}
                    onClose={() => setFormTarget(null)}
                />
            )}

            <ConfirmDialog
                open={deleteTarget !== null}
                title="Hapus Departemen"
                description={
                    <>
                        Hapus departemen <strong>{deleteTarget?.name}</strong>?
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
