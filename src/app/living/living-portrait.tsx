"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { startLivingCanvas } from "./engine";
import { PORTRAIT_SHADER } from "./portrait-shader";

type Props = {
  src: string;
  alt: string;
  width: number;
  height: number;
  sizes: string;
  /** 인물 마스크 (R: 실루엣, G: 변위용 넓은 마스크) */
  maskSrc: string;
};

/** 루프 안의 시간(초) → 눈꺼풀 닫힘 정도 0..1 (약 0.22초 동안 한 번) */
function blinkAt(sec: number) {
  const t = sec - 1.85;
  if (t < 0 || t > 0.22) return 0;
  const s = (x: number) => x * x * (3 - 2 * x);
  if (t < 0.07) return s(t / 0.07);
  if (t < 0.1) return 1;
  return 1 - s((t - 0.1) / 0.12);
}

/** 첫 화면 인물 사진을 3초 길이로 끊김 없이 반복되는 "살아 있는 사진"으로 보여 줍니다. */
export function LivingPortrait({ src, alt, width, height, sizes, maskSrc }: Props) {
  const imgRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canvasRef.current || !imgRef.current) return;
    return startLivingCanvas({
      canvas: canvasRef.current,
      photo: imgRef.current,
      width,
      height,
      objectPositionY: 0.3, // globals.css 의 object-position: 50% 30%
      fragmentShader: PORTRAIT_SHADER,
      maskSrc,
      uniformNames: ["uBlink"],
      frame: (gl, u, sec) => gl.uniform1f(u.uBlink, blinkAt(sec)),
    });
  }, [maskSrc, width, height]);

  return (
    <figure className="hero-photo living">
      <Image ref={imgRef} src={src} alt={alt} width={width} height={height} sizes={sizes} preload />
      <canvas ref={canvasRef} className="living__canvas" aria-hidden="true" />
    </figure>
  );
}
