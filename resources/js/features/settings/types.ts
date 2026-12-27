export interface SettingItem {
    id: number;
    group: string;
    key: string;
    value: unknown;
    description: string | null;
}
