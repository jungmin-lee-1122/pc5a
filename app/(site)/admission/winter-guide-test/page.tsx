"use client";

// ⚠ 테스트용 복사 페이지 — 실제 /admission/winter 는 건드리지 않음
//   강좌안내 [고1] 버튼만 켜서, PDF 대신 페이지 이미지 뷰어로 열리는지 확인하는 용도
import { useCallback, useEffect, useRef, useState } from "react";
import AdmissionTabs from "@/app/components/admission/AdmissionTabs";
import { W27_CSS, initWinter27 } from "../winter/winter27";
import { W27_HTML } from "../winter/winter27Html";
import GuideViewer from "./GuideViewer";

const GUIDES: Record<string, { title: string; sub: string; pages: string[] }> = {
  g1: {
    title: "2027 평촌 윈터스쿨 강좌안내 · 고1",
    sub: "예비 고1 (현 중3)",
    pages: Array.from({ length: 52 }, (_, i) => `/winter-guide/2027-g1/${String(i + 1).padStart(2, "0")}.webp`),
  },
};

// 테스트 페이지에서만: 고1 버튼 켜기, 고2·고3은 '준비 중' 유지
function buildHtml() {
  return W27_HTML.replace('<div class="w-tt is-off"', '<div class="w-tt"')
    .replace('<em class="w-tt-soon">준비 중</em>', "")
    .replace(
      '<a class="v" aria-disabled="true" data-href="/2027-winter-timetable-g1.pdf" aria-label="고1 강좌안내 보기">',
      '<a class="v" href="#" role="button" data-guide="g1" aria-label="고1 강좌안내 보기">',
    )
    .replace(/<div class="w-tt-pill">(<a class="v" aria-disabled="true")/g, '<div class="w-tt-pill off">$1');
}

const TEST_CSS = `
.jr-winter27 .w-tt-pill.off{opacity:.42;cursor:not-allowed;box-shadow:none;transform:none}
.jr-winter27 .w-tt-pill.off a{pointer-events:none}
`;

export default function WinterGuideTestPage() {
  const hostRef = useRef<HTMLDivElement>(null);
  const shadowRef = useRef<ShadowRoot | null>(null);
  const [guide, setGuide] = useState<string | null>(null);
  const close = useCallback(() => setGuide(null), []);

  useEffect(() => {
    document.title = "[테스트] 2027 윈터스쿨 강좌안내 뷰어 | 5A 아카데미 평촌점";
    const host = hostRef.current;
    if (!host) return;

    let shadow = shadowRef.current;
    if (!shadow) {
      shadow = host.attachShadow({ mode: "open" });
      shadowRef.current = shadow;
    }
    shadow.innerHTML = `<style>${W27_CSS}\n${TEST_CSS}</style>${buildHtml()}`;
    const dispose = initWinter27(shadow);

    const onClick = (e: Event) => {
      const a = e
        .composedPath()
        .find((n) => n instanceof HTMLElement && n.dataset.guide) as HTMLElement | undefined;
      if (!a) return;
      e.preventDefault();
      setGuide(a.dataset.guide!);
    };
    shadow.addEventListener("click", onClick);
    return () => {
      shadow?.removeEventListener("click", onClick);
      dispose();
    };
  }, []);

  const g = guide ? GUIDES[guide] : null;

  return (
    <main className="flex-1">
      <meta name="robots" content="noindex, nofollow" />
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link
        href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;700;900&family=Poppins:wght@600;700;800&display=swap"
        rel="stylesheet"
      />

      <div className="relative isolate overflow-hidden border-b border-line bg-brand-light">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/logo-white.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute right-0 top-1/2 -z-10 h-[190%] -translate-y-1/2 select-none opacity-[0.7] sm:right-6"
        />
        <div className="mx-auto max-w-6xl px-5 py-10 lg:px-8">
          <p className="text-sm font-bold text-brand">모집안내</p>
          <h1 className="mt-1.5 text-2xl font-extrabold text-ink sm:text-3xl">2027 윈터스쿨</h1>
          <p className="mt-2 text-sm text-muted">2028 대입 개편, 준비는 이번 겨울부터.</p>
        </div>
      </div>

      <AdmissionTabs contained />

      <div ref={hostRef} className="w-full" />

      {g && <GuideViewer open title={g.title} sub={g.sub} pages={g.pages} onClose={close} />}
    </main>
  );
}
