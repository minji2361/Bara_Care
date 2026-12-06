'use client';

import { useEffect, useRef, useState } from 'react';

import { ProfileCard } from '@/components/ProfileCard';
import { brandColor } from '@/lib/brandcolor';
import { EMPTY_PROFILE, PROFILE_LIMITS, PROFILE_PHOTO_TYPES, type ProfileForm } from '@/lib/profile';

type Status = { kind: 'idle' | 'saving' | 'saved' | 'error'; message?: string };

const inputClass =
    'w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-base text-gray-900 outline-none transition focus:border-green-700 focus:ring-2 focus:ring-green-700/20';

export default function ProfilePage() {
    const [form, setForm] = useState<ProfileForm>(EMPTY_PROFILE);
    const [saved, setSaved] = useState<string>(JSON.stringify(EMPTY_PROFILE));
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState('');
    const [uploading, setUploading] = useState(false);
    const [status, setStatus] = useState<Status>({ kind: 'idle' });
    const fileRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        (async () => {
            try {
                const res = await fetch('/api/profile', { credentials: 'include', cache: 'no-store' });
                const json = await res.json().catch(() => ({}));
                if (!res.ok) throw new Error(json.error ?? '프로필을 불러오지 못했습니다.');
                setForm(json.data);
                setSaved(JSON.stringify(json.data));
            } catch (err) {
                setLoadError(err instanceof Error ? err.message : '프로필을 불러오지 못했습니다.');
            } finally {
                setLoading(false);
            }
        })();
    }, []);

    const cleanCareer = form.career.map((item) => item.trim()).filter(Boolean);
    const payload: ProfileForm = { ...form, name: form.name.trim(), intro: form.intro.trim(), career: cleanCareer };
    const dirty = JSON.stringify(payload) !== saved;

    const update = <K extends keyof ProfileForm>(key: K, value: ProfileForm[K]) => {
        setForm((prev) => ({ ...prev, [key]: value }));
        if (status.kind !== 'saving') setStatus({ kind: 'idle' });
    };

    const updateCareer = (index: number, value: string) =>
        update('career', form.career.map((item, i) => (i === index ? value : item)));

    const handlePhoto = async (file: File | undefined) => {
        if (!file) return;
        if (!PROFILE_PHOTO_TYPES[file.type]) {
            setStatus({ kind: 'error', message: 'JPG 또는 PNG 사진만 올릴 수 있습니다.' });
            return;
        }
        if (file.size > PROFILE_LIMITS.photoBytes) {
            setStatus({ kind: 'error', message: '사진은 5MB 이하로 올려 주세요.' });
            return;
        }

        setUploading(true);
        try {
            const body = new FormData();
            body.append('file', file);
            const res = await fetch('/api/profile/photo', { method: 'POST', credentials: 'include', body });
            const json = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(json.error ?? '사진을 올리지 못했습니다.');
            update('photo_url', json.url);
        } catch (err) {
            setStatus({ kind: 'error', message: err instanceof Error ? err.message : '사진을 올리지 못했습니다.' });
        } finally {
            setUploading(false);
            if (fileRef.current) fileRef.current.value = '';
        }
    };

    const handleSave = async () => {
        if (!payload.name) {
            setStatus({ kind: 'error', message: '이름을 입력해 주세요.' });
            return;
        }
        setStatus({ kind: 'saving' });
        try {
            const res = await fetch('/api/profile', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify(payload),
            });
            const json = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(json.error ?? '저장하지 못했습니다.');
            setForm(json.data);
            setSaved(JSON.stringify(json.data));
            setStatus({
                kind: 'saved',
                message: json.data.is_public ? '저장했어요. 홈 화면에 반영됐어요.' : '저장했어요. 비공개라 홈에는 보이지 않아요.',
            });
        } catch (err) {
            setStatus({ kind: 'error', message: err instanceof Error ? err.message : '저장하지 못했습니다.' });
        }
    };

    if (loading) {
        return <main className="p-8 max-w-6xl mx-auto min-h-screen text-gray-500">프로필을 불러오는 중...</main>;
    }

    if (loadError) {
        return (
            <main className="p-8 max-w-6xl mx-auto min-h-screen">
                <p className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-600">{loadError}</p>
            </main>
        );
    }

    return (
        <main className="p-8 max-w-6xl mx-auto min-h-screen text-gray-900">
            <h1 className="text-4xl font-extrabold mb-8 pb-2 border-b-4" style={{ borderColor: brandColor.orangeish, color: brandColor.deepmoss }}>
                상담사 프로필
            </h1>

            <div className="grid gap-8 lg:grid-cols-2 lg:items-start">
                <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm space-y-6">
                    <div>
                        <label htmlFor="profile-name" className="mb-2 flex justify-between text-sm font-semibold">
                            <span>
                                이름 <span className="text-red-500">*</span>
                            </span>
                            <span className="font-normal text-gray-500">
                                {form.name.length} / {PROFILE_LIMITS.name}
                            </span>
                        </label>
                        <input
                            id="profile-name"
                            className={inputClass}
                            value={form.name}
                            maxLength={PROFILE_LIMITS.name}
                            placeholder="예: 김발아 상담사"
                            onChange={(e) => update('name', e.target.value)}
                        />
                    </div>

                    <div>
                        <span className="mb-2 block text-sm font-semibold">사진</span>
                        <div className="flex flex-wrap items-center gap-4">
                            <div className="h-20 w-20 shrink-0 overflow-hidden rounded-full bg-green-100 grid place-items-center text-3xl">
                                {form.photo_url ? (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img src={form.photo_url} alt="프로필 사진" className="h-full w-full object-cover" />
                                ) : (
                                    <span aria-hidden="true">🌱</span>
                                )}
                            </div>
                            <div className="flex flex-wrap gap-2">
                                <button
                                    type="button"
                                    disabled={uploading}
                                    onClick={() => fileRef.current?.click()}
                                    className="rounded-lg border border-green-700 px-4 py-2 text-sm font-semibold text-green-700 transition hover:bg-green-50 disabled:opacity-60"
                                >
                                    {uploading ? '올리는 중...' : form.photo_url ? '사진 바꾸기' : '사진 올리기'}
                                </button>
                                {form.photo_url && (
                                    <button
                                        type="button"
                                        onClick={() => update('photo_url', null)}
                                        className="rounded-lg px-4 py-2 text-sm font-semibold text-gray-600 transition hover:bg-gray-100"
                                    >
                                        사진 빼기
                                    </button>
                                )}
                            </div>
                            <input
                                ref={fileRef}
                                id="profile-photo"
                                type="file"
                                accept="image/jpeg,image/png"
                                className="hidden"
                                onChange={(e) => handlePhoto(e.target.files?.[0])}
                            />
                        </div>
                        <p className="mt-2 text-xs text-gray-500">JPG·PNG, 5MB 이하. 원형으로 잘려 보여요.</p>
                    </div>

                    <div>
                        <label htmlFor="profile-intro" className="mb-2 flex justify-between text-sm font-semibold">
                            <span>한 줄 소개</span>
                            <span className="font-normal text-gray-500">
                                {form.intro.length} / {PROFILE_LIMITS.intro}
                            </span>
                        </label>
                        <input
                            id="profile-intro"
                            className={inputClass}
                            value={form.intro}
                            maxLength={PROFILE_LIMITS.intro}
                            placeholder="예: 지금의 나를 이해하는 대화를 함께합니다."
                            onChange={(e) => update('intro', e.target.value)}
                        />
                    </div>

                    <div>
                        <span className="mb-2 flex justify-between text-sm font-semibold">
                            <span>자격·경력</span>
                            <span className="font-normal text-gray-500">
                                {form.career.length} / {PROFILE_LIMITS.careerItems}줄
                            </span>
                        </span>
                        <div className="space-y-2">
                            {form.career.map((item, i) => (
                                <div key={i} className="flex gap-2">
                                    <input
                                        id={`profile-career-${i}`}
                                        aria-label={`자격·경력 ${i + 1}번째 줄`}
                                        className={inputClass}
                                        value={item}
                                        maxLength={PROFILE_LIMITS.careerItem}
                                        placeholder="예: 상담심리 석사"
                                        onChange={(e) => updateCareer(i, e.target.value)}
                                    />
                                    <button
                                        type="button"
                                        aria-label={`${i + 1}번째 줄 삭제`}
                                        onClick={() => update('career', form.career.filter((_, j) => j !== i))}
                                        className="shrink-0 rounded-lg px-3 text-sm font-semibold text-gray-500 transition hover:bg-gray-100 hover:text-red-600"
                                    >
                                        삭제
                                    </button>
                                </div>
                            ))}
                        </div>
                        <button
                            type="button"
                            disabled={form.career.length >= PROFILE_LIMITS.careerItems}
                            onClick={() => update('career', [...form.career, ''])}
                            className="mt-2 rounded-lg px-3 py-2 text-sm font-semibold text-green-700 transition hover:bg-green-50 disabled:opacity-50"
                        >
                            + 줄 추가
                        </button>
                        <p className="mt-1 text-xs text-gray-500">실제로 확인된 자격과 경력만 입력해 주세요.</p>
                    </div>

                    <div className="flex items-center justify-between gap-4 rounded-xl bg-gray-50 px-4 py-3">
                        <div>
                            <p className="text-sm font-semibold">홈에 공개</p>
                            <p className="text-xs text-gray-500">켜면 홈 화면 &lsquo;상담사 소개&rsquo;에 보여요.</p>
                        </div>
                        <button
                            type="button"
                            role="switch"
                            id="profile-public"
                            aria-checked={form.is_public}
                            aria-label="홈에 공개"
                            onClick={() => update('is_public', !form.is_public)}
                            className={`relative h-7 w-12 shrink-0 rounded-full transition ${form.is_public ? 'bg-green-700' : 'bg-gray-300'}`}
                        >
                            <span
                                className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${form.is_public ? 'left-6' : 'left-1'}`}
                            />
                        </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 border-t border-gray-200 pt-5">
                        <button
                            type="button"
                            onClick={handleSave}
                            disabled={status.kind === 'saving' || uploading || !dirty}
                            className="rounded-lg px-6 py-3 font-semibold text-white shadow-md transition disabled:cursor-not-allowed disabled:opacity-50"
                            style={{ backgroundColor: brandColor.deepmoss }}
                        >
                            {status.kind === 'saving' ? '저장 중...' : '저장하기'}
                        </button>
                        {status.kind === 'error' && <p className="text-sm font-medium text-red-600" role="alert">{status.message}</p>}
                        {status.kind === 'saved' && <p className="text-sm font-medium text-green-700">{status.message}</p>}
                        {status.kind === 'idle' && dirty && <p className="text-sm text-gray-500">저장하지 않은 변경 사항이 있어요.</p>}
                    </div>
                </section>

                <section className="lg:sticky lg:top-24">
                    <p className="mb-2 text-sm font-semibold text-gray-600">홈에 보이는 모습</p>
                    <ProfileCard profile={{ name: payload.name, photo_url: payload.photo_url, intro: payload.intro, career: cleanCareer }} />
                    {!form.is_public && (
                        <p className="mt-3 text-sm text-gray-500">지금은 비공개라 홈 화면에 보이지 않아요.</p>
                    )}
                </section>
            </div>
        </main>
    );
}
