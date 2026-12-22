'use client';

import { useState } from 'react';

import { BannedWordsPanel } from '@/components/rollpaper/BannedWordsPanel';
import { brandColor } from '@/lib/brandcolor';

const TABS = [
    { id: 'messages', label: '메시지 관리', description: '작성된 응원 메시지를 확인하고 삭제하는 화면입니다.' },
    { id: 'banned-words', label: '금지어 설정', description: '응원 메시지에 쓸 수 없는 단어를 추가하고 삭제하는 화면입니다.' },
] as const;

type TabId = (typeof TABS)[number]['id'];

export default function RollpaperAdminPage() {
    const [active, setActive] = useState<TabId>('messages');
    const current = TABS.find((tab) => tab.id === active) ?? TABS[0];

    return (
        <main className="p-8 max-w-6xl mx-auto min-h-screen text-gray-900">
            <h1 className="text-4xl font-extrabold mb-8 pb-2 border-b-4" style={{ borderColor: brandColor.orangeish, color: brandColor.deepmoss }}>
                롤페이퍼 관리
            </h1>

            <div role="tablist" aria-label="롤페이퍼 관리 탭" className="mb-6 flex gap-2 border-b border-gray-200">
                {TABS.map((tab) => {
                    const selected = tab.id === active;
                    return (
                        <button
                            key={tab.id}
                            id={`rollpaper-tab-${tab.id}`}
                            type="button"
                            role="tab"
                            aria-selected={selected}
                            aria-controls={`rollpaper-panel-${tab.id}`}
                            onClick={() => setActive(tab.id)}
                            className={`-mb-px border-b-4 px-5 py-3 text-base font-bold transition ${
                                selected ? 'text-green-900' : 'border-transparent text-gray-500 hover:text-gray-800'
                            }`}
                            style={selected ? { borderColor: brandColor.orangeish } : undefined}
                        >
                            {tab.label}
                        </button>
                    );
                })}
            </div>

            <section
                id={`rollpaper-panel-${current.id}`}
                role="tabpanel"
                aria-labelledby={`rollpaper-tab-${current.id}`}
                className="rounded-2xl border border-gray-200 bg-white p-8 shadow-sm"
            >
                <h2 className="text-xl font-bold mb-2">{current.label}</h2>
                {current.id === 'banned-words' ? (
                    <BannedWordsPanel />
                ) : (
                    <>
                        <p className="text-gray-600">{current.description}</p>
                        <p className="mt-6 rounded-xl border border-dashed border-gray-300 px-4 py-10 text-center text-gray-500">
                            준비 중입니다.
                        </p>
                    </>
                )}
            </section>
        </main>
    );
}
