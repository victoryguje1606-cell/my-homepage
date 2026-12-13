"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { startLivingCanvas } from "./engine";
import { MAX_EYES, MAX_GLINTS, MAX_REGIONS, SCENE_SHADER } from "./scene-shader";
import { scenes, type Scene, type SceneId } from "./scenes";

type Props = {
  scene: SceneId;
  src: string;
  alt: string;
  width: number;
  height: number;
  sizes: string;
  className?: string;
};

function pack(scene: Scene) {
  const regions = scene.regions.slice(0, MAX_REGIONS).flatMap((r) => [
    r.c[0], r.c[1], r.r[0], r.r[1],
    ...(r.pivot ?? r.c), r.rot ?? 0, r.inner ?? (r.shape === "rect" ? 40 : 0.4),
    ...(r.move ?? [0, 0]), r.phase ?? 0, r.freq ?? 1,
    r.shape === "rect" ? 1 : 0, r.wind ?? 0, r.windScale ?? 60, r.grow ? 1 : 0,
  ]);
  const eyes = scene.eyes.slice(0, MAX_EYES).flatMap((e) => [
    e.c[0], e.c[1], e.r[0], e.r[1],
    e.blinkAt, e.skin[0], e.skin[1], e.lash,
  ]);
  const glints = scene.glints.slice(0, MAX_GLINTS).flatMap((g) => [
    g.c[0], g.c[1], g.radius, g.strength,
    g.freq ?? 1, g.phase ?? 0, 0, 0,
  ]);
  return { regions, eyes, glints };
}

/** 가족 그림을 3초 길이로 끊김 없이 반복되는 "살아 있는 그림"으로 보여 줍니다. */
export function LivingIllustration({ scene: sceneId, src, alt, width, height, sizes, className }: Props) {
  const imgRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canvasRef.current || !imgRef.current) return;
    const scene: Scene = scenes[sceneId];
    const packed = pack(scene);
    return startLivingCanvas({
      canvas: canvasRef.current,
      photo: imgRef.current,
      width,
      height,
      fragmentShader: SCENE_SHADER,
      uniformNames: [
        "uCam", "uReg", "uRegCount", "uEye", "uEyeCount", "uGlint", "uGlintCount", "uSun", "uAir",
      ],
      setup: (gl, u) => {
        const { camera, sun, air } = scene;
        gl.uniform4f(u.uCam, camera.focus[0], camera.focus[1], camera.zoom, camera.pan);
        if (packed.regions.length) gl.uniform4fv(u.uReg, packed.regions);
        gl.uniform1f(u.uRegCount, packed.regions.length / 16);
        if (packed.eyes.length) gl.uniform4fv(u.uEye, packed.eyes);
        gl.uniform1f(u.uEyeCount, packed.eyes.length / 8);
        if (packed.glints.length) gl.uniform4fv(u.uGlint, packed.glints);
        gl.uniform1f(u.uGlintCount, packed.glints.length / 8);
        gl.uniform4f(u.uSun, sun.uv[0], sun.uv[1], sun.key, sun.rays);
        gl.uniform4f(u.uAir, air.dust, air.dapple, air.dappleFromY, air.warmth);
      },
    });
  }, [sceneId, width, height]);

  return (
    <figure className={`${className ?? ""} living`}>
      <Image ref={imgRef} src={src} alt={alt} width={width} height={height} sizes={sizes} />
      <canvas ref={canvasRef} className="living__canvas" aria-hidden="true" />
    </figure>
  );
}
