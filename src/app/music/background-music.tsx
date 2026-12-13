"use client";

import { useEffect, useRef, useState } from "react";
import { AmbientMusic } from "./ambient-music";

const STORAGE_KEY = "bgm";
const CHECK_MS = 500;

/**
 * 배경음악 + 오른쪽 아래 재생/정지 버튼.
 *
 * 브라우저는 방문자의 동작 없이 소리를 자동 재생하지 못하게 막기 때문에,
 * 방문자가 페이지를 처음 터치·클릭하거나 키를 누르는 순간 음악이 시작됩니다.
 * 버튼으로 끄면 그 선택을 기억해 다음 방문에도 자동으로 켜지지 않습니다.
 */
export function BackgroundMusic() {
  const [playing, setPlaying] = useState(false);
  const musicRef = useRef<AmbientMusic | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // 버튼으로 켜기/끄기
  const toggle = () => {
    const music = (musicRef.current ??= new AmbientMusic());
    if (playing) {
      setPlaying(false);
      music.stop();
      try {
        localStorage.setItem(STORAGE_KEY, "off");
      } catch {}
    } else {
      setPlaying(true);
      music.start();
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {}
      setTimeout(() => {
        if (!music.audible) setPlaying(false);
      }, CHECK_MS);
    }
  };

  // 첫 사용자 동작에서 자동 시작 (버튼으로 끈 적이 있으면 시작하지 않음)
  useEffect(() => {
    let optedOut = false;
    try {
      optedOut = localStorage.getItem(STORAGE_KEY) === "off";
    } catch {}

    const events = ["pointerup", "keydown", "touchend", "click"] as const;
    const remove = () =>
      events.forEach((ev) => window.removeEventListener(ev, onInteraction, true));
    let pendingCheck: ReturnType<typeof setTimeout> | null = null;

    function onInteraction(e: Event) {
      if (buttonRef.current?.contains(e.target as Node)) {
        remove(); // 버튼을 직접 눌렀으면 버튼 동작에 맡김
        return;
      }
      if (pendingCheck) return;
      const music = (musicRef.current ??= new AmbientMusic());
      music.start();
      setPlaying(true);
      // 스크롤 같은 동작은 재생 허용이 안 될 수 있어, 실제로 켜졌는지 확인 후 아니면 다음 동작에서 다시 시도
      pendingCheck = setTimeout(() => {
        pendingCheck = null;
        if (music.audible) remove();
        else setPlaying(false);
      }, CHECK_MS);
    }

    if (!optedOut) events.forEach((ev) => window.addEventListener(ev, onInteraction, true));

    const onVisibility = () => void musicRef.current?.setHidden(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      remove();
      if (pendingCheck) clearTimeout(pendingCheck);
      document.removeEventListener("visibilitychange", onVisibility);
      musicRef.current?.dispose();
      musicRef.current = null;
    };
  }, []);

  return (
    <button
      ref={buttonRef}
      type="button"
      className="bgm-button"
      data-playing={playing}
      aria-pressed={playing}
      aria-label={playing ? "배경음악 끄기" : "배경음악 켜기"}
      title={playing ? "배경음악 끄기" : "배경음악 켜기"}
      onClick={toggle}
    >
      {playing ? (
        <span className="bgm-bars" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
        </span>
      ) : (
        <svg className="bgm-icon" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" />
        </svg>
      )}
      <span className="bgm-label" aria-hidden="true">
        {playing ? "음악 끄기" : "음악 켜기"}
      </span>
    </button>
  );
}
