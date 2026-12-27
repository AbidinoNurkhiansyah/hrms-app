import { Head } from '@inertiajs/react';
import { useState } from 'react';
import { SETTING_GROUPS, type SettingItem, SettingsGroupForm } from '../../features/settings';
import AppLayout from '../../layouts/AppLayout';

export default function SettingsIndex({ settings }: { settings: SettingItem[] }) {
    const [activeGroup, setActiveGroup] = useState<string>('company');
    const byKey = new Map(settings.map((s) => [s.key, s.value]));
    const groupConfig = SETTING_GROUPS.find((g) => g.id === activeGroup) ?? SETTING_GROUPS[0];

    const initialValues: Record<string, string | number> = Object.fromEntries(
        groupConfig.fields.map((f) => {
            const raw = byKey.has(f.key) ? byKey.get(f.key) : f.fallback;
            return [f.key, typeof raw === 'number' || typeof raw === 'string' ? raw : f.fallback];
        }),
    );

    return (
        <AppLayout title="Settings">
            <Head title="Settings" />

            <div className="mb-4 flex flex-wrap gap-1.5 border-b border-slate-200 pb-3">
                {SETTING_GROUPS.map((g) => (
                    <button
                        key={g.id}
                        type="button"
                        onClick={() => setActiveGroup(g.id)}
                        className={`h-8 cursor-pointer rounded px-3 text-xs font-medium transition-colors duration-100 ${
                            activeGroup === g.id
                                ? 'bg-blue-600 text-white'
                                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                        }`}
                    >
                        {g.label}
                    </button>
                ))}
            </div>

            <SettingsGroupForm
                key={groupConfig.id}
                group={groupConfig.id}
                fields={groupConfig.fields}
                initialValues={initialValues}
            />
        </AppLayout>
    );
}
