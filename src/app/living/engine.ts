/**
 * "살아 있는 그림" 공용 WebGL 엔진.
 *
 * 화면에 이미 표시된 <img>(next/image)를 텍스처로 써서 셰이더로 움직임을 그리고,
 * 같은 크기의 <canvas>를 그 위에 겹쳐 서서히 나타나게 합니다.
 *
 * - 화면 근처(300px)에 처음 들어올 때 초기화 (첫 화면 밖 이미지는 늦게 시작)
 * - 화면 밖·탭 숨김이면 렌더링 중지
 * - 동작 줄이기 / WebGL 미지원 / 오류 → 원본 이미지 그대로
 * - 개발 모드에서 ?living-t=1.9 로 특정 시점(초)에 고정해 확인 가능
 */

export const LOOP_SEC = 3;

export type UniformMap = Record<string, WebGLUniformLocation | null>;

export type LivingConfig = {
  canvas: HTMLCanvasElement;
  photo: HTMLImageElement;
  /** 좌표 기준이 되는 원본 이미지 크기 */
  width: number;
  height: number;
  /** CSS object-position 세로 값(0..1). 크롭이 없으면 무시됨 */
  objectPositionY?: number;
  fragmentShader: string;
  maskSrc?: string;
  /** 공통(uImg, uMask, uImgSize, uCrop, uRes, uPhase, uSec) 외 추가 uniform 이름 */
  uniformNames?: string[];
  /** 프로그램 연결 직후 한 번 (고정 uniform 설정) */
  setup?: (gl: WebGLRenderingContext, u: UniformMap) => void;
  /** 매 프레임 (sec: 루프 안의 시간 0..3) */
  frame?: (gl: WebGLRenderingContext, u: UniformMap, sec: number) => void;
};

const VERTEX_SHADER = /* glsl */ `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = vec2(aPos.x * 0.5 + 0.5, 0.5 - aPos.y * 0.5);
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const COMMON_UNIFORMS = ["uImg", "uMask", "uImgSize", "uCrop", "uRes", "uPhase", "uSec"];

export function startLivingCanvas(cfg: LivingConfig): () => void {
  const { canvas, photo, width, height } = cfg;
  const objectPositionY = cfg.objectPositionY ?? 0.5;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const frozenSec =
    process.env.NODE_ENV !== "production"
      ? Number.parseFloat(new URLSearchParams(location.search).get("living-t") ?? "")
      : Number.NaN;
  const frozen = Number.isFinite(frozenSec);

  let gl: WebGLRenderingContext | null = null;
  let uni: UniformMap = {};
  let photoTex: WebGLTexture | null = null;
  let uploadedH = 0;
  let raf = 0;
  let visible = false;
  let started = false;
  let ready = false;
  let disposed = false;
  const cleanups: Array<() => void> = [];

  const loadImage = (url: string) =>
    new Promise<HTMLImageElement>((resolve, reject) => {
      const im = new window.Image();
      im.decoding = "async";
      im.onload = () => resolve(im);
      im.onerror = reject;
      im.src = url;
    });

  const waitForPhoto = () =>
    photo.complete && photo.naturalWidth > 0
      ? Promise.resolve()
      : new Promise<void>((resolve, reject) => {
          photo.addEventListener("load", () => resolve(), { once: true });
          photo.addEventListener("error", reject, { once: true });
        });

  function compile(g: WebGLRenderingContext, type: number, source: string) {
    const sh = g.createShader(type)!;
    g.shaderSource(sh, source);
    g.compileShader(sh);
    if (!g.getShaderParameter(sh, g.COMPILE_STATUS)) {
      throw new Error(g.getShaderInfoLog(sh) ?? "shader compile failed");
    }
    return sh;
  }

  function makeTexture(g: WebGLRenderingContext, unit: number, source: TexImageSource | null) {
    const tex = g.createTexture();
    g.activeTexture(g.TEXTURE0 + unit);
    g.bindTexture(g.TEXTURE_2D, tex);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR);
    if (source) g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, source);
    return tex;
  }

  /** 사진을 캔버스 해상도에 맞게 고품질로 미리 줄여 올림 (밉맵 없는 축소 샘플링의 계단 현상 방지) */
  function uploadPhoto(targetH: number) {
    if (!gl) return;
    const natW = photo.naturalWidth;
    const natH = photo.naturalHeight;
    const th = Math.min(natH, Math.round(targetH));
    if (Math.abs(th - uploadedH) < 24) return;
    uploadedH = th;
    const tw = Math.round((th * natW) / natH);
    let source: TexImageSource = photo;
    if (th < natH) {
      const off = document.createElement("canvas");
      off.width = tw;
      off.height = th;
      const ctx = off.getContext("2d");
      if (ctx) {
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(photo, 0, 0, tw, th);
        source = off;
      }
    }
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, photoTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, source);
  }

  function resize() {
    if (!gl) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cw = canvas.clientWidth;
    const ch = canvas.clientHeight;
    if (!cw || !ch) return;
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);

    // object-fit: cover 와 같은 크롭
    const imgAspect = width / height;
    const boxAspect = cw / ch;
    let sx = 1, sy = 1, ox = 0, oy = 0;
    if (boxAspect > imgAspect) {
      sy = imgAspect / boxAspect;
      oy = (1 - sy) * objectPositionY;
    } else {
      sx = boxAspect / imgAspect;
      ox = (1 - sx) * 0.5;
    }
    gl.uniform4f(uni.uCrop, ox, oy, sx, sy);
    gl.uniform2f(uni.uRes, canvas.width, canvas.height);
    uploadPhoto((canvas.height / sy) * 1.03); // 카메라 줌 여유 3%
    if (ready && !raf) draw(performance.now());
  }

  function draw(now: number) {
    if (!gl) return;
    const sec = frozen ? frozenSec % LOOP_SEC : ((now / 1000) % LOOP_SEC);
    gl.uniform1f(uni.uPhase, sec / LOOP_SEC);
    gl.uniform1f(uni.uSec, sec);
    cfg.frame?.(gl, uni, sec);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function loop(now: number) {
    draw(now);
    raf = requestAnimationFrame(loop);
  }

  function updateRunning() {
    const shouldRun = ready && visible && !document.hidden && !reduceMotion.matches && !frozen;
    if (shouldRun && !raf) raf = requestAnimationFrame(loop);
    if (!shouldRun && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
    canvas.dataset.ready = String(ready && !reduceMotion.matches);
  }

  async function init() {
    if (reduceMotion.matches || gl || started) return;
    started = true;
    const g = canvas.getContext("webgl", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: false,
      preserveDrawingBuffer: false,
      powerPreference: "low-power",
    });
    if (!g) return;

    const [mask] = await Promise.all([
      cfg.maskSrc ? loadImage(cfg.maskSrc) : Promise.resolve(null),
      waitForPhoto(),
    ]);
    if (disposed) return;
    await photo.decode().catch(() => {});
    if (disposed) return;

    const prog = g.createProgram()!;
    g.attachShader(prog, compile(g, g.VERTEX_SHADER, VERTEX_SHADER));
    g.attachShader(prog, compile(g, g.FRAGMENT_SHADER, cfg.fragmentShader));
    g.linkProgram(prog);
    if (!g.getProgramParameter(prog, g.LINK_STATUS)) {
      throw new Error(g.getProgramInfoLog(prog) ?? "program link failed");
    }
    g.useProgram(prog);

    const buf = g.createBuffer();
    g.bindBuffer(g.ARRAY_BUFFER, buf);
    g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
    const aPos = g.getAttribLocation(prog, "aPos");
    g.enableVertexAttribArray(aPos);
    g.vertexAttribPointer(aPos, 2, g.FLOAT, false, 0, 0);

    for (const name of [...COMMON_UNIFORMS, ...(cfg.uniformNames ?? [])]) {
      uni[name] = g.getUniformLocation(prog, name);
    }
    photoTex = makeTexture(g, 0, null);
    g.uniform1i(uni.uImg, 0);
    if (mask) {
      makeTexture(g, 1, mask);
      g.uniform1i(uni.uMask, 1);
    }
    g.uniform2f(uni.uImgSize, width, height);
    cfg.setup?.(g, uni);

    gl = g;
    resize();
    if (!uploadedH) uploadPhoto(photo.naturalHeight);
    draw(performance.now());
    ready = true;
    updateRunning();
  }

  const start = () =>
    init().catch((err) => {
      if (process.env.NODE_ENV !== "production") console.warn("[living]", err);
      ready = false;
      updateRunning();
    });

  // 화면 근처에 오면 초기화
  const nearIo = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting) {
        nearIo.disconnect();
        start();
      }
    },
    { rootMargin: "300px 0px" },
  );
  nearIo.observe(canvas);
  cleanups.push(() => nearIo.disconnect());

  // 실제로 보일 때만 재생
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    updateRunning();
  });
  io.observe(canvas);
  cleanups.push(() => io.disconnect());

  const ro = new ResizeObserver(() => resize());
  ro.observe(canvas);
  cleanups.push(() => ro.disconnect());

  const onVisibility = () => updateRunning();
  document.addEventListener("visibilitychange", onVisibility);
  cleanups.push(() => document.removeEventListener("visibilitychange", onVisibility));

  const onMotionPref = () => {
    if (!reduceMotion.matches && !gl) start();
    updateRunning();
  };
  reduceMotion.addEventListener("change", onMotionPref);
  cleanups.push(() => reduceMotion.removeEventListener("change", onMotionPref));

  const onLost = (e: Event) => {
    e.preventDefault();
    ready = false;
    updateRunning();
  };
  canvas.addEventListener("webglcontextlost", onLost);
  cleanups.push(() => canvas.removeEventListener("webglcontextlost", onLost));

  return () => {
    disposed = true;
    if (raf) cancelAnimationFrame(raf);
    cleanups.forEach((fn) => fn());
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    gl = null;
    uni = {};
  };
}
