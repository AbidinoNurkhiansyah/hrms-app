import { Head, router } from '@inertiajs/react';
import { useState } from 'react';
import ConfirmDialog from '../../components/ConfirmDialog';
import { HolidayFormModal, type HolidayRow, HolidaysTable } from '../../features/holidays';
import AppLayout from '../../layouts/AppLayout';

export default function HolidaysIndex({ holidays }: { holidays: HolidayRow[] }) {
    const [formTarget, setFormTarget] = useState<{ item: HolidayRow | null } | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<HolidayRow | null>(null);
    const [deleting, setDeleting] = useState(false);

    function confirmDelete() {
        if (!deleteTarget) return;
        setDeleting(true);
        router.delete(`/holidays/${deleteTarget.id}`, {
            preserveState: true,
            preserveScroll: true,
            onFinish: () => {
                setDeleting(false);
                setDeleteTarget(null);
            },
        });
    }

    return (
        <AppLayout title="Holidays">
            <Head title="Holidays" />

            <div className="mb-4 flex items-center justify-between gap-3">
                <p className="text-xs text-slate-500">Kalender hari libur nasional, perusahaan, dan cuti bersama.</p>
                <button
                    type="button"
                    onClick={() => setFormTarget({ item: null })}
                    className="h-9 cursor-pointer rounded bg-blue-600 px-3.5 text-xs font-medium text-white hover:bg-blue-700"
                >
                    + Tambah Libur
                </button>
            </div>

            <HolidaysTable holidays={holidays} onEdit={(item) => setFormTarget({ item })} onDelete={setDeleteTarget} />

            {formTarget && <HolidayFormModal item={formTarget.item} onClose={() => setFormTarget(null)} />}

            <ConfirmDialog
                open={deleteTarget !== null}
                title="Hapus Hari Libur"
                description={
                    <>
                        Hapus <strong>{deleteTarget?.name}</strong> ({deleteTarget?.date})?
                    </>
                }
                confirmLabel="Hapus"
                variant="danger"
                loading={deleting}
                onConfirm={confirmDelete}
                onCancel={() => setDeleteTarget(null)}
            />
        </AppLayout>
    );
}
