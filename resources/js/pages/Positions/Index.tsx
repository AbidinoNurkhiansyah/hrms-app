import { Head, router } from '@inertiajs/react';
import { useState } from 'react';
import ConfirmDialog from '../../components/ConfirmDialog';
import {
    type PositionDepartmentRef,
    PositionFormModal,
    type PositionRow,
    PositionsTable,
    PositionsToolbar,
    usePositionFilters,
} from '../../features/positions';
import { usePermissions } from '../../hooks/usePermissions';
import AppLayout from '../../layouts/AppLayout';

export default function PositionsIndex({
    positions,
    departments,
}: {
    positions: PositionRow[];
    departments: PositionDepartmentRef[];
}) {
    const { can } = usePermissions();
    const canManage = can('positions.manage');
    const [formTarget, setFormTarget] = useState<{ item: PositionRow | null } | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<PositionRow | null>(null);
    const [deleteError, setDeleteError] = useState<string | null>(null);
    const [deleting, setDeleting] = useState(false);

    const { filters, levels, filteredPositions, hasFilter, updateFilter, resetFilters } = usePositionFilters(positions);

    function confirmDelete() {
        if (!deleteTarget) return;
        setDeleting(true);
        setDeleteError(null);
        router.delete(`/positions/${deleteTarget.id}`, {
            preserveState: true,
            preserveScroll: true,
            onSuccess: () => {
                setDeleteTarget(null);
                setDeleteError(null);
            },
            onError: (errors) => {
                setDeleteError(errors.position ?? Object.values(errors)[0] ?? 'Gagal menghapus jabatan.');
            },
            onFinish: () => setDeleting(false),
        });
    }

    return (
        <AppLayout title="Positions">
            <Head title="Positions" />

            <div className="mb-4 flex items-center justify-between gap-3">
                <p className="text-xs text-slate-500">Daftar jabatan, level, dan rentang gaji.</p>
                {canManage && (
                    <button
                        type="button"
                        onClick={() => setFormTarget({ item: null })}
                        className="h-9 cursor-pointer rounded bg-blue-600 px-3.5 text-xs font-medium text-white hover:bg-blue-700"
                    >
                        + Tambah Jabatan
                    </button>
                )}
            </div>

            <PositionsToolbar
                filters={filters}
                departments={departments}
                levels={levels}
                totalCount={positions.length}
                filteredCount={filteredPositions.length}
                hasFilter={hasFilter}
                onChange={updateFilter}
                onReset={resetFilters}
            />

            <PositionsTable
                positions={filteredPositions}
                canManage={canManage}
                hasFilter={hasFilter}
                onEdit={(item) => setFormTarget({ item })}
                onDelete={(item) => {
                    setDeleteError(null);
                    setDeleteTarget(item);
                }}
            />

            {formTarget && (
                <PositionFormModal
                    item={formTarget.item}
                    departments={departments}
                    onClose={() => setFormTarget(null)}
                />
            )}

            <ConfirmDialog
                open={deleteTarget !== null}
                title="Hapus Jabatan"
                description={
                    <>
                        Hapus jabatan <strong>{deleteTarget?.name}</strong>?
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
