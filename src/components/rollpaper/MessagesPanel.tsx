'use client';

import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from 'react';

import {
    VERDICTS,
    VERDICT_LABEL,
    type MessageWithVerdict,
    type Verdict,
    type VerdictCounts,
} from '@/lib/rollpaper';

type Period = 'all' | 'today' | 'week' | 'month30' | 'thisMonth' | 'custom';

const PERIODS: { id: Period; label: string }[] = [
    { id: 'all', label: '전체' },
    { id: 'today', label: '오늘' },
    { id: 'week', label: '최근 7일' },
    { id: 'month30', label: '최근 30일' },
    { id: 'thisMonth', label: '이번 달' },
];

const PAGE_SIZES = [10, 20, 50];
const PREVIEW_LENGTH = 30;

const VERDICT_STYLE: Record<Verdict, { badge: string; dot: string }> = {
    pass: { badge: 'bg-green-50 text-green-800 border-green-200', dot: 'bg-green-500' },
    caution: { badge: 'bg-yellow-50 text-yellow-800 border-yellow-300', dot: 'bg-yellow-400' },
    danger: { badge: 'bg-red-50 text-red-700 border-red-200', dot: 'bg-red-500' },
};

const inputClass =
    'rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none transition focus:border-green-700 focus:ring-2 focus:ring-green-700/20';

/* ───────────── 날짜 (한국 시간 기준 YYYY-MM-DD) ───────────── */

function todayKst(): string {
    return new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' });
}

function addDays(date: string, days: number): string {
    const [y, m, d] = date.split('-').map(Number);
    return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

function periodRange(period: Period): { from: string; to: string } {
    const today = todayKst();
    switch (period) {
        case 'today':
            return { from: today, to: today };
        case 'week':
            return { from: addDays(today, -6), to: today };
        case 'month30':
            return { from: addDays(today, -29), to: today };
        case 'thisMonth':
            return { from: `${today.slice(0, 8)}01`, to: today };
        default:
            return { from: '', to: '' };
    }
}

function formatDateTime(iso: string): string {
    const parts = new Intl.DateTimeFormat('sv-SE', {
        timeZone: 'Asia/Seoul',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
    }).format(new Date(iso));
    return parts;
}

function preview(text: string): string {
    const chars = Array.from(text.replace(/\s+/g, ' ').trim());
    return chars.length > PREVIEW_LENGTH ? `${chars.slice(0, PREVIEW_LENGTH).join('')}…` : chars.join('');
}

function escapeRegExp(text: string): string {
    return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function readError(res: Response, fallback: string) {
    const json = await res.json().catch(() => ({}));
    return typeof json.error === 'string' ? json.error : fallback;
}

/* ───────────── 작은 부품 ───────────── */

function VerdictBadge({ verdict }: { verdict: Verdict }) {
    const style = VERDICT_STYLE[verdict];
    return (
        <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-bold ${style.badge}`}>
            <span className={`h-2 w-2 rounded-full ${style.dot}`} aria-hidden="true" />
            {VERDICT_LABEL[verdict]}
        </span>
    );
}

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
    useEffect(() => {
        const onKey = (event: KeyboardEvent) => {
            if (event.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [onClose]);

    return (
        <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) onClose();
            }}
        >
            <div role="dialog" aria-modal="true" aria-label={title} className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
                {children}
            </div>
        </div>
    );
}

/** 내용에서 걸린 금지어를 강조해서 보여준다. */
function HighlightedText({ text, words }: { text: string; words: string[] }) {
    if (words.length === 0) return <>{text}</>;
    const pattern = new RegExp(`(${words.map(escapeRegExp).join('|')})`, 'gi');
    return (
        <>
            {text.split(pattern).map((part, index) =>
                index % 2 === 1 ? (
                    <mark key={index} className="rounded bg-red-100 px-0.5 text-red-700">
                        {part}
                    </mark>
                ) : (
                    <Fragment key={index}>{part}</Fragment>
                ),
            )}
        </>
    );
}

/* ───────────── 메시지 관리 탭 ───────────── */

/** 롤페이퍼 관리 → 메시지 관리 탭 */
export function MessagesPanel() {
    // 조회 조건 (조회 버튼을 눌러야 적용된다)
    const [period, setPeriod] = useState<Period>('all');
    const [from, setFrom] = useState('');
    const [to, setTo] = useState('');
    const [verdicts, setVerdicts] = useState<Verdict[]>([]);

    // 조회 결과
    const [rows, setRows] = useState<MessageWithVerdict[]>([]);
    const [counts, setCounts] = useState<VerdictCounts | null>(null);
    const [truncated, setTruncated] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);

    // 선택 / 페이지
    const [selected, setSelected] = useState<Set<string>>(new Set());
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(20);

    // 팝업
    const [detail, setDetail] = useState<MessageWithVerdict | null>(null);
    const [confirmIds, setConfirmIds] = useState<string[] | null>(null);
    const [deleting, setDeleting] = useState(false);

    const selectAllRef = useRef<HTMLInputElement>(null);

    const search = useCallback(async (conditions: { from: string; to: string; verdicts: Verdict[] }) => {
        setLoading(true);
        setError('');
        try {
            const query = new URLSearchParams();
            if (conditions.from) query.set('from', conditions.from);
            if (conditions.to) query.set('to', conditions.to);
            if (conditions.verdicts.length > 0) query.set('verdicts', conditions.verdicts.join(','));

            const res = await fetch(`/api/rollpaper/messages?${query.toString()}`, { credentials: 'include', cache: 'no-store' });
            if (!res.ok) throw new Error(await readError(res, '메시지를 불러오지 못했습니다.'));
            const json = await res.json();
            setRows(json.data ?? []);
            setCounts(json.counts ?? null);
            setTruncated(Boolean(json.truncated));
            // 조회를 다시 하면 선택은 초기화한다. (화면에 없는 메시지가 선택된 채 지워지는 일을 막기 위해)
            setSelected(new Set());
            setPage(1);
        } catch (err) {
            setError(err instanceof Error ? err.message : '메시지를 불러오지 못했습니다.');
            setRows([]);
            setCounts(null);
            setSelected(new Set());
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        search({ from: '', to: '', verdicts: [] });
    }, [search]);

    const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
    const currentPage = Math.min(page, totalPages);
    const pageRows = useMemo(() => rows.slice((currentPage - 1) * pageSize, currentPage * pageSize), [rows, currentPage, pageSize]);

    const allSelected = rows.length > 0 && selected.size === rows.length;
    const someSelected = selected.size > 0 && !allSelected;

    useEffect(() => {
        if (selectAllRef.current) selectAllRef.current.indeterminate = someSelected;
    }, [someSelected]);

    const pickPeriod = (next: Period) => {
        setPeriod(next);
        const range = periodRange(next);
        setFrom(range.from);
        setTo(range.to);
    };

    const toggleVerdict = (verdict: Verdict) =>
        setVerdicts((prev) => (prev.indexOf(verdict) === -1 ? [...prev, verdict] : prev.filter((v) => v !== verdict)));

    const handleSearch = () => {
        setNotice(null);
        if (from && to && from > to) {
            setNotice({ kind: 'error', text: '시작일이 종료일보다 늦을 수 없습니다.' });
            return;
        }
        search({ from, to, verdicts });
    };

    const handleReset = () => {
        setPeriod('all');
        setFrom('');
        setTo('');
        setVerdicts([]);
        setNotice(null);
        search({ from: '', to: '', verdicts: [] });
    };

    const toggleRow = (id: string) =>
        setSelected((prev) => {
            const next = new Set(prev);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
        });

    // 맨 위 체크박스: 현재 페이지가 아니라 조회된 모든 메시지를 선택/해제한다.
    const toggleAll = () => setSelected(allSelected ? new Set() : new Set(rows.map((row) => row.id)));

    const requestDelete = (ids: string[]) => {
        if (ids.length === 0) return;
        setNotice(null);
        setConfirmIds(ids);
    };

    const runDelete = async () => {
        if (!confirmIds || deleting) return;
        setDeleting(true);
        try {
            const res = await fetch('/api/rollpaper/messages', {
                method: 'DELETE',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ids: confirmIds }),
            });
            if (!res.ok) throw new Error(await readError(res, '메시지를 삭제하지 못했습니다.'));
            const json = await res.json().catch(() => ({}));
            setConfirmIds(null);
            setDetail(null);
            await search({ from, to, verdicts });
            setNotice({ kind: 'ok', text: `${json.deleted ?? confirmIds.length}건을 삭제했습니다.` });
        } catch (err) {
            setConfirmIds(null);
            setNotice({ kind: 'error', text: err instanceof Error ? err.message : '메시지를 삭제하지 못했습니다.' });
        } finally {
            setDeleting(false);
        }
    };

    const pageNumbers = useMemo(() => {
        const start = Math.max(1, currentPage - 2);
        const end = Math.min(totalPages, start + 4);
        const first = Math.max(1, end - 4);
        return Array.from({ length: end - first + 1 }, (_, i) => first + i);
    }, [currentPage, totalPages]);

    return (
        <div className="space-y-5">
            {/* 조회 조건 */}
            <div className="space-y-4 rounded-xl border border-gray-200 bg-gray-50 p-4">
                <div className="flex flex-wrap items-center gap-2">
                    <span className="w-12 text-sm font-semibold text-gray-700">기간</span>
                    {PERIODS.map((item) => (
                        <button
                            key={item.id}
                            type="button"
                            onClick={() => pickPeriod(item.id)}
                            className={`rounded-full border px-3 py-1 text-sm font-medium transition ${
                                period === item.id
                                    ? 'border-green-800 bg-green-800 text-white'
                                    : 'border-gray-300 bg-white text-gray-700 hover:border-green-700'
                            }`}
                        >
                            {item.label}
                        </button>
                    ))}
                    <span className="ml-2 text-sm text-gray-500">직접 지정</span>
                    <input
                        type="date"
                        aria-label="시작일"
                        className={inputClass}
                        value={from}
                        onChange={(e) => {
                            setFrom(e.target.value);
                            setPeriod('custom');
                        }}
                    />
                    <span className="text-gray-400">~</span>
                    <input
                        type="date"
                        aria-label="종료일"
                        className={inputClass}
                        value={to}
                        onChange={(e) => {
                            setTo(e.target.value);
                            setPeriod('custom');
                        }}
                    />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <span className="w-12 text-sm font-semibold text-gray-700">판정</span>
                    <button
                        type="button"
                        onClick={() => setVerdicts([])}
                        className={`rounded-full border px-3 py-1 text-sm font-medium transition ${
                            verdicts.length === 0
                                ? 'border-green-800 bg-green-800 text-white'
                                : 'border-gray-300 bg-white text-gray-700 hover:border-green-700'
                        }`}
                    >
                        전체
                    </button>
                    {VERDICTS.map((verdict) => {
                        const on = verdicts.indexOf(verdict) !== -1;
                        return (
                            <button
                                key={verdict}
                                type="button"
                                aria-pressed={on}
                                onClick={() => toggleVerdict(verdict)}
                                className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-medium transition ${
                                    on ? 'border-green-800 bg-white ring-2 ring-green-700/30' : 'border-gray-300 bg-white text-gray-700 hover:border-green-700'
                                }`}
                            >
                                <span className={`h-2.5 w-2.5 rounded-full ${VERDICT_STYLE[verdict].dot}`} aria-hidden="true" />
                                {VERDICT_LABEL[verdict]}
                            </button>
                        );
                    })}
                </div>

                <div className="flex justify-end gap-2">
                    <button
                        type="button"
                        onClick={handleReset}
                        className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-100"
                    >
                        초기화
                    </button>
                    <button
                        type="button"
                        onClick={handleSearch}
                        disabled={loading}
                        className="rounded-lg bg-green-800 px-5 py-2 text-sm font-bold text-white transition hover:bg-green-900 disabled:opacity-60"
                    >
                        {loading ? '조회 중...' : '조회'}
                    </button>
                </div>
            </div>

            {/* 결과 요약 + 삭제 */}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-gray-700">
                    {counts ? (
                        <>
                            기간 내 <b>총 {counts.total}건</b> · 통과 {counts.pass} · 주의 {counts.caution} · 경고 {counts.danger}
                            <span className="ml-2 text-gray-500">(조회 결과 {rows.length}건)</span>
                        </>
                    ) : (
                        '\u00a0'
                    )}
                </p>
                <div className="flex items-center gap-3">
                    <span className="text-sm text-gray-600">{selected.size}건 선택됨</span>
                    <button
                        type="button"
                        disabled={selected.size === 0}
                        onClick={() => requestDelete(Array.from(selected))}
                        className="rounded-lg bg-red-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        선택 삭제 ({selected.size})
                    </button>
                </div>
            </div>

            {truncated && (
                <p className="rounded-lg bg-yellow-50 px-4 py-3 text-sm text-yellow-800">
                    최신 2,000건까지만 불러왔습니다. 기간을 좁혀서 조회해 주세요.
                </p>
            )}
            {notice && (
                <p
                    role="status"
                    className={`rounded-lg px-4 py-3 text-sm font-medium ${notice.kind === 'ok' ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-600'}`}
                >
                    {notice.text}
                </p>
            )}
            {error && <p className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-600">{error}</p>}

            {/* 그리드 */}
            <div className="overflow-x-auto rounded-xl border border-gray-200">
                <table className="w-full min-w-[640px] text-left text-sm">
                    <thead className="bg-gray-50 text-gray-600">
                        <tr>
                            <th className="w-12 px-4 py-3">
                                <input
                                    ref={selectAllRef}
                                    type="checkbox"
                                    aria-label="조회된 메시지 전체 선택"
                                    checked={allSelected}
                                    disabled={rows.length === 0}
                                    onChange={toggleAll}
                                    className="h-4 w-4 accent-green-800"
                                />
                            </th>
                            <th className="w-36 px-4 py-3 font-semibold">작성자</th>
                            <th className="px-4 py-3 font-semibold">내용</th>
                            <th className="w-28 px-4 py-3 font-semibold">금지어 판정</th>
                            <th className="w-40 px-4 py-3 font-semibold">작성일시</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 bg-white">
                        {loading && rows.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="px-4 py-10 text-center text-gray-500">
                                    불러오는 중...
                                </td>
                            </tr>
                        ) : rows.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="px-4 py-10 text-center text-gray-500">
                                    조회된 메시지가 없습니다.
                                </td>
                            </tr>
                        ) : (
                            pageRows.map((row) => (
                                <tr
                                    key={row.id}
                                    className={`cursor-pointer transition hover:bg-green-50/50 ${selected.has(row.id) ? 'bg-green-50' : ''}`}
                                    onClick={() => setDetail(row)}
                                >
                                    <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                                        <input
                                            type="checkbox"
                                            aria-label={`${row.name}의 메시지 선택`}
                                            checked={selected.has(row.id)}
                                            onChange={() => toggleRow(row.id)}
                                            className="h-4 w-4 accent-green-800"
                                        />
                                    </td>
                                    <td className="px-4 py-3 font-medium text-gray-900">{row.name}</td>
                                    <td className="px-4 py-3 text-gray-700">{preview(row.message)}</td>
                                    <td className="px-4 py-3">
                                        <VerdictBadge verdict={row.verdict} />
                                    </td>
                                    <td className="whitespace-nowrap px-4 py-3 text-gray-500">{formatDateTime(row.created_at)}</td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* 페이지 */}
            {rows.length > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <label className="flex items-center gap-2 text-sm text-gray-600">
                        페이지당
                        <select
                            className={inputClass}
                            value={pageSize}
                            onChange={(e) => {
                                setPageSize(Number(e.target.value));
                                setPage(1);
                            }}
                        >
                            {PAGE_SIZES.map((size) => (
                                <option key={size} value={size}>
                                    {size}줄
                                </option>
                            ))}
                        </select>
                    </label>
                    <nav aria-label="페이지" className="flex items-center gap-1">
                        <button
                            type="button"
                            disabled={currentPage === 1}
                            onClick={() => setPage(currentPage - 1)}
                            className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm disabled:opacity-40"
                        >
                            이전
                        </button>
                        {pageNumbers.map((number) => (
                            <button
                                key={number}
                                type="button"
                                aria-current={number === currentPage ? 'page' : undefined}
                                onClick={() => setPage(number)}
                                className={`min-w-[36px] rounded-lg border px-2 py-1.5 text-sm ${
                                    number === currentPage ? 'border-green-800 bg-green-800 font-bold text-white' : 'border-gray-300 hover:bg-gray-50'
                                }`}
                            >
                                {number}
                            </button>
                        ))}
                        <button
                            type="button"
                            disabled={currentPage === totalPages}
                            onClick={() => setPage(currentPage + 1)}
                            className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm disabled:opacity-40"
                        >
                            다음
                        </button>
                    </nav>
                </div>
            )}

            {/* 상세 팝업 */}
            {detail && !confirmIds && (
                <Modal title="메시지 상세" onClose={() => setDetail(null)}>
                    <div className="mb-4 flex items-center justify-between gap-3">
                        <h3 className="text-lg font-bold text-gray-900">메시지 상세</h3>
                        <VerdictBadge verdict={detail.verdict} />
                    </div>
                    <dl className="space-y-3 text-sm">
                        <div>
                            <dt className="font-semibold text-gray-500">작성자</dt>
                            <dd className="mt-0.5 text-gray-900">
                                <HighlightedText text={detail.name} words={detail.verdict === 'danger' ? detail.matched : []} />
                            </dd>
                        </div>
                        <div>
                            <dt className="font-semibold text-gray-500">내용</dt>
                            <dd className="mt-0.5 max-h-60 overflow-y-auto whitespace-pre-wrap break-words rounded-lg bg-gray-50 p-3 text-gray-900">
                                <HighlightedText text={detail.message} words={detail.verdict === 'danger' ? detail.matched : []} />
                            </dd>
                        </div>
                        <div>
                            <dt className="font-semibold text-gray-500">작성일시</dt>
                            <dd className="mt-0.5 text-gray-900">{formatDateTime(detail.created_at)}</dd>
                        </div>
                        {detail.verdict !== 'pass' && (
                            <div>
                                <dt className="font-semibold text-gray-500">걸린 금지어</dt>
                                <dd className="mt-0.5 text-gray-900">
                                    {detail.matched.join(', ')}
                                    {detail.verdict === 'caution' && (
                                        <span className="ml-2 text-gray-500">(공백·숫자·특수문자를 뺀 표현에서 발견됨)</span>
                                    )}
                                </dd>
                            </div>
                        )}
                    </dl>
                    <div className="mt-6 flex justify-end gap-2">
                        <button
                            type="button"
                            onClick={() => requestDelete([detail.id])}
                            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-red-700"
                        >
                            이 메시지 삭제
                        </button>
                        <button
                            type="button"
                            onClick={() => setDetail(null)}
                            className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
                        >
                            닫기
                        </button>
                    </div>
                </Modal>
            )}

            {/* 삭제 확인 팝업 */}
            {confirmIds && (
                <Modal title="삭제 확인" onClose={() => (deleting ? undefined : setConfirmIds(null))}>
                    <h3 className="text-lg font-bold text-gray-900">메시지 삭제</h3>
                    <p className="mt-3 text-gray-700">
                        선택한 <b className="text-red-600">{confirmIds.length}건</b>을 삭제할까요?
                    </p>
                    <p className="mt-1 text-sm text-gray-500">삭제하면 복구할 수 없습니다.</p>
                    <div className="mt-6 flex justify-end gap-2">
                        <button
                            type="button"
                            disabled={deleting}
                            onClick={() => setConfirmIds(null)}
                            className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
                        >
                            취소
                        </button>
                        <button
                            type="button"
                            disabled={deleting}
                            onClick={runDelete}
                            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-red-700 disabled:opacity-60"
                        >
                            {deleting ? '삭제 중...' : '삭제'}
                        </button>
                    </div>
                </Modal>
            )}
        </div>
    );
}
