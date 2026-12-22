'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';

import { BANNED_WORD_MAX_LENGTH, type BannedWord } from '@/lib/rollpaper';

const inputClass =
    'w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-base text-gray-900 outline-none transition focus:border-green-700 focus:ring-2 focus:ring-green-700/20';

async function readError(res: Response, fallback: string) {
    const json = await res.json().catch(() => ({}));
    return typeof json.error === 'string' ? json.error : fallback;
}

/** 롤페이퍼 관리 → 금지어 설정 탭 */
export function BannedWordsPanel() {
    const [words, setWords] = useState<BannedWord[]>([]);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState('');
    const [input, setInput] = useState('');
    const [adding, setAdding] = useState(false);
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const [message, setMessage] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);

    const load = useCallback(async () => {
        try {
            const res = await fetch('/api/rollpaper/banned-words', { credentials: 'include', cache: 'no-store' });
            if (!res.ok) throw new Error(await readError(res, '금지어를 불러오지 못했습니다.'));
            const json = await res.json();
            setWords(json.data ?? []);
            setLoadError('');
        } catch (err) {
            setLoadError(err instanceof Error ? err.message : '금지어를 불러오지 못했습니다.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        load();
    }, [load]);

    const handleAdd = async (event: FormEvent) => {
        event.preventDefault();
        const word = input.trim();
        if (!word || adding) return;

        setAdding(true);
        setMessage(null);
        try {
            const res = await fetch('/api/rollpaper/banned-words', {
                method: 'POST',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ word }),
            });
            if (!res.ok) throw new Error(await readError(res, '금지어를 추가하지 못했습니다.'));
            const json = await res.json();
            setWords((prev) => [json.data, ...prev]);
            setInput('');
            setMessage({ kind: 'ok', text: `"${json.data.word}"을(를) 금지어로 추가했습니다.` });
        } catch (err) {
            setMessage({ kind: 'error', text: err instanceof Error ? err.message : '금지어를 추가하지 못했습니다.' });
        } finally {
            setAdding(false);
        }
    };

    const handleDelete = async (item: BannedWord) => {
        if (deletingId) return;
        if (!window.confirm(`"${item.word}"을(를) 금지어에서 삭제할까요?`)) return;

        setDeletingId(item.id);
        setMessage(null);
        try {
            const res = await fetch(`/api/rollpaper/banned-words/${item.id}`, { method: 'DELETE', credentials: 'include' });
            // 404 는 이미 지워진 항목이므로 목록에서만 정리한다.
            if (!res.ok && res.status !== 404) throw new Error(await readError(res, '금지어를 삭제하지 못했습니다.'));
            setWords((prev) => prev.filter((word) => word.id !== item.id));
            setMessage({ kind: 'ok', text: `"${item.word}"을(를) 삭제했습니다.` });
        } catch (err) {
            setMessage({ kind: 'error', text: err instanceof Error ? err.message : '금지어를 삭제하지 못했습니다.' });
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <div className="space-y-6">
            <p className="text-gray-600">
                여기에 등록한 단어가 들어간 응원 메시지는 저장되지 않습니다. 영문 대소문자는 구분하지 않고 같은 단어로 봅니다.
            </p>

            <form onSubmit={handleAdd} className="flex flex-col gap-3 sm:flex-row">
                <div className="flex-1">
                    <label htmlFor="banned-word-input" className="sr-only">
                        금지어
                    </label>
                    <input
                        id="banned-word-input"
                        className={inputClass}
                        value={input}
                        maxLength={BANNED_WORD_MAX_LENGTH}
                        placeholder="추가할 금지어를 입력하세요"
                        onChange={(e) => setInput(e.target.value)}
                    />
                </div>
                <button
                    type="submit"
                    disabled={adding || !input.trim()}
                    className="rounded-lg bg-green-800 px-6 py-3 text-base font-bold text-white transition hover:bg-green-900 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {adding ? '추가 중...' : '추가'}
                </button>
            </form>

            {message && (
                <p
                    role="status"
                    className={`rounded-lg px-4 py-3 text-sm font-medium ${
                        message.kind === 'ok' ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-600'
                    }`}
                >
                    {message.text}
                </p>
            )}

            {loading ? (
                <p className="text-gray-500">금지어를 불러오는 중...</p>
            ) : loadError ? (
                <p className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-600">{loadError}</p>
            ) : words.length === 0 ? (
                <p className="rounded-xl border border-dashed border-gray-300 px-4 py-10 text-center text-gray-500">
                    등록된 금지어가 없습니다.
                </p>
            ) : (
                <div>
                    <p className="mb-3 text-sm font-semibold text-gray-700">등록된 금지어 {words.length}개</p>
                    <ul className="flex flex-wrap gap-2">
                        {words.map((item) => (
                            <li
                                key={item.id}
                                className="flex items-center gap-2 rounded-full border border-gray-300 bg-gray-50 py-1.5 pl-4 pr-2 text-sm"
                            >
                                <span className="font-medium text-gray-900">{item.word}</span>
                                <button
                                    type="button"
                                    onClick={() => handleDelete(item)}
                                    disabled={deletingId === item.id}
                                    aria-label={`${item.word} 삭제`}
                                    className="flex h-6 w-6 items-center justify-center rounded-full text-gray-500 transition hover:bg-red-100 hover:text-red-600 disabled:opacity-50"
                                >
                                    ×
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}
