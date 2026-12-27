import { Head } from '@inertiajs/react';
import { useState } from 'react';
import Modal from '../../components/Modal';
import {
    ProfileChangeRequestForm,
    ProfileChangeRequestList,
    type ProfileChangeRequestRow,
    type ProfileEmployee,
    ProfileEmploymentTab,
    ProfileFamiliesTab,
    ProfileHeaderCard,
    ProfilePersonalTab,
} from '../../features/profile';
import AppLayout from '../../layouts/AppLayout';

type ProfileTab = 'personal' | 'employment' | 'families' | 'requests';

export default function ProfileIndex({
    employee,
    changeRequests,
}: {
    employee: ProfileEmployee | null;
    changeRequests: ProfileChangeRequestRow[];
}) {
    const [tab, setTab] = useState<ProfileTab>('personal');
    const [showRequestModal, setShowRequestModal] = useState(false);
    const pendingCount = changeRequests.filter((r) => r.status === 'pending_approval').length;

    const tabs: { id: ProfileTab; label: string; count?: number }[] = [
        { id: 'personal', label: 'Data Pribadi' },
        { id: 'employment', label: 'Kepegawaian & Bank' },
        { id: 'families', label: 'Keluarga', count: employee?.families?.length ?? 0 },
        { id: 'requests', label: 'Pengajuan Perubahan', count: pendingCount },
    ];

    return (
        <AppLayout title="Profil Saya">
            <Head title="Profil Saya" />

            {!employee ? (
                <div className="rounded-md border border-slate-200 bg-white p-6 text-sm text-slate-600">
                    Akun Anda belum terhubung dengan data kepegawaian. Hubungi HR untuk menautkan akun.
                </div>
            ) : (
                <div className="space-y-5">
                    <ProfileHeaderCard employee={employee} />

                    <div className="flex flex-wrap items-center justify-between gap-1 border-b border-slate-200">
                        {tabs.map((item) => (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => setTab(item.id)}
                                className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 border-b-2 px-4 py-2 text-center text-xs font-medium transition-colors ${
                                    tab === item.id
                                        ? 'border-blue-600 text-blue-600'
                                        : 'border-transparent text-slate-500 hover:text-slate-800'
                                }`}
                            >
                                <span>{item.label}</span>
                                {typeof item.count === 'number' && item.count > 0 && (
                                    <span className="rounded-full bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-600">
                                        {item.count}
                                    </span>
                                )}
                            </button>
                        ))}
                    </div>

                    {tab === 'personal' && <ProfilePersonalTab employee={employee} />}
                    {tab === 'employment' && <ProfileEmploymentTab employee={employee} />}
                    {tab === 'families' && <ProfileFamiliesTab families={employee.families ?? []} />}
                    {tab === 'requests' && (
                        <>
                            <ProfileChangeRequestList
                                requests={changeRequests}
                                action={
                                    <button
                                        type="button"
                                        onClick={() => setShowRequestModal(true)}
                                        className="h-8 cursor-pointer rounded bg-blue-600 px-3 text-xs font-medium text-white hover:bg-blue-700"
                                    >
                                        Ajukan Perubahan
                                    </button>
                                }
                            />
                            {showRequestModal && (
                                <Modal
                                    title="Ajukan Perubahan Data Pribadi"
                                    size="lg"
                                    onClose={() => setShowRequestModal(false)}
                                >
                                    <ProfileChangeRequestForm
                                        employee={employee}
                                        onClose={() => setShowRequestModal(false)}
                                    />
                                </Modal>
                            )}
                        </>
                    )}
                </div>
            )}
        </AppLayout>
    );
}
