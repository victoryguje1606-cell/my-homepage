/**
 * 일러스트용 "살아 있는 그림" 셰이더 (데이터 기반).
 *
 * 그림마다 scenes.ts 에 적은 영역(region)·눈(eye)·반짝임(glint)·빛 설정을 uniform 으로 받아
 * 그림 한 장을 부드러운 변위장으로 휘게 만들어 움직입니다. 잘라 붙인 레이어가 없어서
 * 이중 윤곽(고스트)이 생기지 않습니다.
 *
 * 영역 하나 = vec4 4개
 *   r0: center.xy, radius.xy (사각형이면 half size)
 *   r1: pivot.xy, rotateAmp(rad), inner(가장자리 부드러움: 타원은 안쪽 비율, 사각형은 px)
 *   r2: translateAmp.xy, phase, freq(루프당 반복 횟수, 정수)
 *   r3: shape(0 타원, 1 사각형), windAmp(px), windScale(px), grow(1 = 아래로 갈수록 강해짐)
 * 눈 하나 = vec4 2개
 *   e0: center.xy, radius.xy
 *   e1: blinkAt(초), skin.xy(눈꺼풀 색을 가져올 피부 위치), lash(속눈썹 두께 px)
 * 반짝임 하나 = vec4 2개
 *   g0: center.xy, radius, strength
 *   g1: freq, phase, 0, 0
 *
 * 시간 함수는 모두 3초 루프의 정수배 주기라서 끝과 처음이 정확히 이어집니다.
 */

export const MAX_REGIONS = 20;
export const MAX_EYES = 6;
export const MAX_GLINTS = 8;

export const SCENE_SHADER = /* glsl */ `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

varying vec2 vUv;
uniform sampler2D uImg;
uniform vec2 uImgSize;
uniform vec4 uCrop;
uniform vec2 uRes;
uniform float uPhase;
uniform float uSec;

uniform vec4 uCam;        // focus.xy, zoomAmp, panAmp(px)
uniform vec4 uReg[${MAX_REGIONS * 4}];
uniform float uRegCount;
uniform vec4 uEye[${MAX_EYES * 2}];
uniform float uEyeCount;
uniform vec4 uGlint[${MAX_GLINTS * 2}];
uniform float uGlintCount;
uniform vec4 uSun;        // sun.uv, keyStrength, rayStrength
uniform vec4 uAir;        // dustStrength, dappleStrength, dappleFromY(uv), warmth

const float TAU = 6.2831853;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 3; i++) { v += a * noise(p); p = p * 2.03 + 17.1; a *= 0.5; }
  return v;
}
vec2 rotateAround(vec2 p, vec2 c, float a) {
  vec2 d = p - c;
  float s = sin(a), co = cos(a);
  return c + vec2(co * d.x - s * d.y, s * d.x + co * d.y);
}
vec3 img(vec2 p) { return texture2D(uImg, p / uImgSize).rgb; }

float regionWeight(vec2 q, vec4 r0, vec4 r1, vec4 r3) {
  vec2 d = q - r0.xy;
  if (r3.x > 0.5) {
    vec2 a = abs(d) - r0.zw;
    return (1.0 - smoothstep(0.0, r1.w, a.x)) * (1.0 - smoothstep(0.0, r1.w, a.y));
  }
  return 1.0 - smoothstep(r1.w, 1.0, length(d / r0.zw));
}

float blinkCurve(float t) {
  t = mod(t, 3.0);
  if (t > 0.24) return 0.0;
  if (t < 0.07) return smoothstep(0.0, 0.07, t);
  if (t < 0.10) return 1.0;
  return 1.0 - smoothstep(0.10, 0.24, t);
}

// 일러스트 눈꺼풀: 눈 아래 피부색으로 덮고, 닫히는 선에 진한 속눈썹을 그림
vec3 eyelid(vec3 col, vec2 q, vec4 e0, vec4 e1, float p) {
  vec2 c = e0.xy, r = e0.zw;
  vec2 d = q - c;
  float xn = d.x / r.x;
  if (abs(xn) > 1.3) return col;
  float arc = sqrt(max(0.0, 1.0 - xn * xn));
  float lt = e1.w;
  float top = -r.y * arc;
  float bot = r.y * arc * 0.85;
  float edge = mix(top, bot, p);
  float on = smoothstep(0.0, 0.14, p);
  float cover = smoothstep(top - lt * 1.7 - 2.0, top - lt * 1.7, d.y)
              * (1.0 - smoothstep(edge - 0.8, edge + 0.8, d.y))
              * (1.0 - smoothstep(1.0, 1.22, abs(xn))) * on;
  // 블러셔가 없는 깨끗한 피부 한 점의 색 (일러스트 피부는 단색이라 자연스러움)
  vec3 skin = (img(e1.yz) + img(e1.yz + vec2(2.0, 0.0)) + img(e1.yz + vec2(0.0, 2.0))) / 3.0;
  skin *= mix(1.0, 0.95, smoothstep(edge - r.y, edge, d.y)); // 눈꺼풀 끝 쪽 아주 옅은 그늘
  col = mix(col, skin, cover);
  float lash = (1.0 - smoothstep(lt * 0.5, lt * 0.5 + 1.2, abs(d.y - edge)))
             * (1.0 - smoothstep(0.88, 1.12, abs(xn))) * on;
  return mix(col, vec3(0.17, 0.12, 0.11), lash * 0.9);
}

void main() {
  float w = uPhase * TAU;
  float ease = 0.5 - 0.5 * cos(w);

  // 카메라: 초점 쪽으로 천천히 다가갔다 돌아옴 + 미세 패닝
  vec2 P = (uCrop.xy + vUv * uCrop.zw) * uImgSize;
  P = uCam.xy + (P - uCam.xy) / (1.0 + uCam.z * (0.25 + ease));
  P -= vec2(sin(w), 0.4 * sin(2.0 * w)) * uCam.w;

  // 영역별 움직임 (역방향 샘플링: 출력 위치 → 원본에서 가져올 위치)
  vec2 q = P;
  for (int i = 0; i < ${MAX_REGIONS}; i++) {
    if (float(i) >= uRegCount) break;
    vec4 r0 = uReg[i * 4];
    vec4 r1 = uReg[i * 4 + 1];
    vec4 r2 = uReg[i * 4 + 2];
    vec4 r3 = uReg[i * 4 + 3];
    float wt = regionWeight(q, r0, r1, r3);
    if (wt <= 0.0) continue;
    float s = sin(w * r2.w + r2.z);
    if (r3.w > 0.5) wt *= clamp((q.y - (r0.y - r0.w)) / (2.0 * r0.w), 0.0, 1.0);
    if (r1.z != 0.0) q = rotateAround(q, r1.xy, -r1.z * s * wt);
    q -= r2.xy * s * wt;
    if (r3.y > 0.0) {
      vec2 orbit = 0.55 * vec2(cos(w + r2.z), sin(w + r2.z));
      vec2 np = q / r3.z;
      float wave = sin(w * r2.w + r2.z - (q.x + q.y) / (r3.z * 1.6));
      float n1 = noise(np + orbit) - 0.5;
      float n2 = noise(np + vec2(5.3, 1.7) + orbit) - 0.5;
      q -= r3.y * wt * vec2(0.6 * wave + 1.6 * n1, 1.0 * n2);
    }
  }

  vec3 col = img(q);

  // 눈 깜빡임
  for (int i = 0; i < ${MAX_EYES}; i++) {
    if (float(i) >= uEyeCount) break;
    vec4 e0 = uEye[i * 2];
    vec4 e1 = uEye[i * 2 + 1];
    float p = blinkCurve(uSec - e1.x);
    if (p > 0.002) col = eyelid(col, q, e0, e1, p);
  }

  // 반짝임 (금박·광택 부분)
  for (int i = 0; i < ${MAX_GLINTS}; i++) {
    if (float(i) >= uGlintCount) break;
    vec4 g0 = uGlint[i * 2];
    vec4 g1 = uGlint[i * 2 + 1];
    float d = length(q - g0.xy) / g0.z;
    float pulse = pow(0.5 + 0.5 * sin(w * g1.x + g1.y), 3.0);
    col += vec3(1.0, 0.93, 0.72) * exp(-d * d * 2.5) * pulse * g0.w;
  }

  vec3 warm = mix(vec3(1.0), vec3(1.0, 0.84, 0.6), uAir.w);
  float aspect = uRes.x / uRes.y;
  vec2 sv = (vUv - uSun.xy) * vec2(aspect, 1.0);
  float sd = length(sv);

  // 햇살: 해 쪽에서 드는 부드러운 빛 (세기가 천천히 숨 쉬듯)
  float key = 1.0 - smoothstep(0.0, 1.2, sd);
  col = 1.0 - (1.0 - col) * (1.0 - warm * key * key * uSun.z * (1.0 + 0.25 * sin(w + 0.5)));

  // 빛줄기: 해에서 퍼지는 줄기가 원형 경로로 천천히 흔들림
  float ang = atan(sv.y, sv.x);
  float rays = noise(vec2(ang * 9.0, 0.0) + 0.6 * vec2(cos(w), sin(w)));
  rays = smoothstep(0.45, 0.95, rays) * (1.0 - smoothstep(0.05, 1.1, sd));
  col = 1.0 - (1.0 - col) * (1.0 - warm * rays * uSun.w);

  // 바닥에 드리운 나뭇잎 사이 햇살 무늬
  if (uAir.y > 0.0) {
    vec2 lp = q / 140.0 + 0.3 * vec2(cos(w), sin(w));
    float leaf = smoothstep(0.5, 0.78, fbm(lp));
    col += warm * leaf * uAir.y * smoothstep(uAir.z, uAir.z + 0.1, vUv.y);
  }

  // 빛 속 먼지
  if (uAir.x > 0.0) {
    vec3 dust = vec3(0.0);
    for (int i = 0; i < 16; i++) {
      float fi = float(i);
      vec2 base = uSun.xy + (vec2(hash(vec2(fi, 1.3)), hash(vec2(fi, 7.1))) - 0.5) * vec2(0.9, 0.8) + vec2(0.0, 0.25);
      float k = 1.0 + mod(fi, 2.0);
      float ph = hash(vec2(fi, 3.7)) * TAU;
      vec2 pos = base + vec2(sin(w * k + ph) * 0.012, cos(w + ph) * 0.018);
      float size = mix(2.0, 4.5, hash(vec2(fi, 9.2))) * uRes.y / 560.0;
      float dd = length((vUv - pos) * uRes);
      float twinkle = 0.55 + 0.45 * sin(w * k + ph * 1.7);
      dust += exp(-dd * dd / (size * size)) * twinkle;
    }
    col += vec3(1.0, 0.95, 0.85) * dust * uAir.x;
  }

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;
