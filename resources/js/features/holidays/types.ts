export interface HolidayRow {
    id: number;
    date: string;
    name: string;
    type: 'national' | 'company' | 'collective_leave';
    is_recurring: boolean;
    description: string | null;
}
