import { Link } from '@inertiajs/react';

export interface PaginationLink {
    url: string | null;
    label: string;
    page?: number | null;
    active: boolean;
}

export interface Paginated<T> {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
    links: PaginationLink[];
}

function formatLabel(label: string): string {
    return label.replace(/&laquo;/g, '«').replace(/&raquo;/g, '»');
}

export default function Pagination<T>({
    paginator,
    perPageOptions,
    onPerPageChange,
}: {
    paginator: Paginated<T>;
    perPageOptions?: number[];
    onPerPageChange?: (perPage: number) => void;
}) {
    if (paginator.total === 0) return null;

    return (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
            <div className="flex flex-wrap items-center gap-2.5">
                {perPageOptions && onPerPageChange && (
                    <select
                        value={paginator.per_page}
                        onChange={(e) => onPerPageChange(Number(e.target.value))}
                        aria-label="Jumlah data per halaman"
                        className="h-7 rounded border border-slate-200 bg-white px-2 font-mono text-[11px] text-slate-700 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
                    >
                        {perPageOptions.map((n) => (
                            <option key={n} value={n}>
                                {n}
                            </option>
                        ))}
                    </select>
                )}
                <p className="font-mono tabular-nums">
                    Menampilkan {paginator.from ?? 0}–{paginator.to ?? 0} dari {paginator.total} data
                </p>
            </div>

            {paginator.last_page > 1 && (
                <nav aria-label="Pagination" className="flex flex-wrap items-center gap-1">
                    {paginator.links.map((link, index) => {
                        const text = formatLabel(link.label);
                        if (!link.url) {
                            return (
                                <span
                                    key={`${text}-${index}`}
                                    className="inline-flex h-7 min-w-7 items-center justify-center rounded border border-slate-200 bg-slate-50 px-2 font-mono text-[11px] text-slate-400"
                                >
                                    {text}
                                </span>
                            );
                        }

                        return (
                            <Link
                                key={`${text}-${index}`}
                                href={link.url}
                                preserveState
                                preserveScroll
                                aria-current={link.active ? 'page' : undefined}
                                className={`inline-flex h-7 min-w-7 items-center justify-center rounded border px-2 font-mono text-[11px] transition-colors duration-100 ${
                                    link.active
                                        ? 'border-blue-600 bg-blue-600 font-semibold text-white'
                                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                                }`}
                            >
                                {text}
                            </Link>
                        );
                    })}
                </nav>
            )}
        </div>
    );
}
