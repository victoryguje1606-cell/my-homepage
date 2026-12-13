/**
 * 살아 있는 인물 사진(living portrait) 셰이더.
 *
 * 사진 한 장을 여러 개의 "부드러운 변위장(displacement field)"으로 미세하게 휘게 만들어
 * 레이어를 잘라 겹칠 때 생기는 이중 윤곽(고스트) 없이 부위별로 따로 움직이게 합니다.
 *
 *  - 카메라: 얼굴을 향한 느린 푸시인 + 미세한 패닝
 *  - 패럴랙스: 인물(전경)과 배경이 서로 다른 거리만큼 이동 (마스크 G 채널)
 *  - 호흡: 인물 전체가 아래쪽 기준으로 아주 미세하게 들림
 *  - 고개: 목을 축으로 0.3° 안팎의 회전 + 끄덕임
 *  - 머리카락: 양쪽 웨이브 끝부분만 좌우로 살랑임
 *  - 눈 깜빡임: 윗눈꺼풀 피부색으로 눈을 덮었다 여는 절차적 표현
 *  - 빛: 왼쪽 위 창가에서 드는 따뜻한 햇살, 배경 벽에 비치는 나뭇잎 그림자, 빛 속 먼지
 *
 * 모든 움직임은 위상 uPhase(0→1, 3초) 의 정수배 주기 함수라서 끝 프레임과 첫 프레임이
 * 정확히 같습니다(끊김 없는 무한 반복).
 * 좌표는 원본 사진(1200×1800) 픽셀 기준입니다.
 */

export const PORTRAIT_SHADER = /* glsl */ `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

varying vec2 vUv;
uniform sampler2D uImg;
uniform sampler2D uMask;   // R: 인물 실루엣, G: 넓게 번진 변위용 마스크
uniform vec2 uImgSize;     // 1200, 1800
uniform vec4 uCrop;        // object-fit: cover 크롭 (offset.xy, scale.zw)
uniform vec2 uRes;         // 캔버스 픽셀 크기
uniform float uPhase;      // 0..1 (3초 루프)
uniform float uBlink;      // 0(뜸)..1(감음)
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
float ellipseDist(vec2 p, vec2 c, vec2 r) { return length((p - c) / r); }
vec3 img(vec2 p) { return texture2D(uImg, p / uImgSize).rgb; }

// 절차적 눈꺼풀: 눈 위·아래 피부색으로 눈을 덮고 경계에 속눈썹 선을 그립니다.
vec3 eyelid(vec3 col, vec2 q, vec2 c, vec2 r, float p) {
  vec2 d = q - c;
  float xn = d.x / r.x;
  if (abs(xn) > 1.2) return col;
  float arc = sqrt(max(0.0, 1.0 - xn * xn));
  float top = -r.y * arc - 1.5;          // 윗눈꺼풀 선
  float bot = r.y * arc * 0.85;          // 아랫눈꺼풀 선
  float edge = mix(top, bot, p);         // 현재 눈꺼풀 끝
  float cover = smoothstep(top - 5.0, top + 1.5, d.y)
              * (1.0 - smoothstep(edge - 0.9, edge + 0.9, d.y))
              * (1.0 - smoothstep(0.82, 1.12, abs(xn)));
  // 눈꺼풀 피부: 눈 위(쌍꺼풀 아래)와 눈 밑 피부를 섞고 가로로 살짝 흐림
  vec3 above = (img(vec2(q.x - 2.0, c.y + top - 6.5)) + img(vec2(q.x, c.y + top - 6.5)) + img(vec2(q.x + 2.0, c.y + top - 6.5))) / 3.0;
  vec3 below = (img(vec2(q.x - 2.0, c.y + bot + 7.0)) + img(vec2(q.x, c.y + bot + 7.0)) + img(vec2(q.x + 2.0, c.y + bot + 7.0))) / 3.0;
  vec3 skin = mix(above, below, 0.45);
  skin *= 0.965 * mix(1.0, 0.9, smoothstep(edge - 7.0, edge, d.y)); // 눈꺼풀 끝으로 갈수록 살짝 그늘
  col = mix(col, skin, cover);
  float lash = exp(-pow((d.y - edge) / 1.4, 2.0))
             * (1.0 - smoothstep(0.7, 1.05, abs(xn)))
             * smoothstep(0.12, 0.55, p);
  return mix(col, vec3(0.12, 0.09, 0.09), lash * 0.7);
}

void main() {
  float w = uPhase * TAU;
  float s1 = sin(w);
  float ease = 0.5 - 0.5 * cos(w);            // 0 → 1 → 0

  // --- 카메라: 화면 → 원본 사진 좌표, 얼굴 쪽으로 느린 푸시인 ---
  vec2 P = (uCrop.xy + vUv * uCrop.zw) * uImgSize;
  vec2 focus = vec2(695.0, 640.0);
  P = focus + (P - focus) / (1.0 + 0.024 * ease);

  vec4 mk = texture2D(uMask, P / uImgSize);
  float fg = smoothstep(0.04, 0.96, mk.g);

  // --- 패럴랙스: 전경(인물)은 크게, 배경은 작게 움직여 깊이감 ---
  vec2 pan = vec2(s1, 0.35 * sin(2.0 * w));
  vec2 q = P - pan * mix(2.0, 6.5, fg);

  // --- 호흡: 인물만, 아래쪽을 기준으로 미세하게 들림 ---
  float breath = 0.5 - 0.5 * cos(w - 0.7);
  q.y += (1800.0 - q.y) * 0.0028 * breath * fg;

  // --- 고개: 목을 축으로 아주 작은 회전 + 끄덕임 ---
  float head = 1.0 - smoothstep(0.92, 1.3, ellipseDist(q, vec2(695.0, 600.0), vec2(300.0, 300.0)));
  float tilt = 0.0052 * sin(w + 0.4) + 0.0016 * sin(2.0 * w);
  q = rotateAround(q, vec2(692.0, 860.0), -tilt * head);
  q.y -= 1.1 * sin(2.0 * w + 1.1) * head;

  // --- 머리카락: 양쪽 웨이브 끝만 살랑 (얼굴은 건드리지 않음) ---
  float tipFade = smoothstep(600.0, 740.0, q.y);
  float hairL = (1.0 - smoothstep(0.45, 1.0, ellipseDist(q, vec2(515.0, 745.0), vec2(62.0, 118.0)))) * tipFade;
  float hairR = (1.0 - smoothstep(0.45, 1.0, ellipseDist(q, vec2(880.0, 735.0), vec2(62.0, 120.0)))) * tipFade;
  q.x -= hairL * (3.6 * sin(w + 0.9) + 1.1 * sin(2.0 * w + 2.0));
  q.x -= hairR * (3.6 * sin(w + 1.6) + 1.1 * sin(2.0 * w + 0.3));
  q.y -= (hairL + hairR) * 1.2 * sin(2.0 * w + 0.5);

  vec3 col = img(q);

  // --- 눈 깜빡임 ---
  if (uBlink > 0.002) {
    col = eyelid(col, q, vec2(633.0, 597.0), vec2(30.0, 10.5), uBlink);
    col = eyelid(col, q, vec2(751.0, 601.0), vec2(29.0, 8.5), uBlink);
  }

  // --- 빛과 색감 ---
  float person = texture2D(uMask, q / uImgSize).r;
  float bgAmt = 1.0 - person;
  vec3 warm = vec3(1.0, 0.85, 0.62);

  // 배경 벽: 민트·아이보리 쪽으로 아주 살짝
  col = mix(col, col * vec3(0.985, 1.015, 0.985) + vec3(0.012, 0.018, 0.004), bgAmt * 0.7);

  // 창가 나뭇잎 사이로 드는 햇살 무늬 (원형 경로로 흘러 루프가 이어짐)
  float zone = 1.0 - smoothstep(0.0, 1.15, length((vUv - vec2(0.02, 0.0)) * vec2(1.0, 0.85)));
  vec2 lp = vUv * vec2(2.6, 3.4) + vec2(cos(w), sin(w)) * 0.28;
  float leaf = smoothstep(0.48, 0.74, fbm(lp * 1.7 + 3.0));
  col += warm * leaf * zone * 0.085 * bgAmt;

  // 왼쪽 위에서 드는 부드러운 키 라이트 (세기가 천천히 숨 쉬듯)
  float key = 1.0 - smoothstep(0.0, 1.05, distance(vUv, vec2(0.03 * s1 - 0.02, -0.06)));
  col = 1.0 - (1.0 - col) * (1.0 - warm * key * key * (0.11 + 0.03 * sin(w + 0.5)));

  // 오른쪽 아래의 아주 옅은 그림자 변화
  float shade = smoothstep(0.55, 1.25, vUv.x * 0.6 + vUv.y * 0.7);
  col *= 1.0 - shade * (0.035 + 0.012 * sin(w + 2.2));

  // 햇살 속 먼지
  vec3 dust = vec3(0.0);
  for (int i = 0; i < 14; i++) {
    float fi = float(i);
    vec2 base = vec2(hash(vec2(fi, 1.3)), hash(vec2(fi, 7.1))) * vec2(0.85, 0.7) + vec2(0.02, 0.01);
    float k = 1.0 + mod(fi, 2.0);
    float ph = hash(vec2(fi, 3.7)) * TAU;
    vec2 pos = base + vec2(sin(w * k + ph) * 0.014, cos(w + ph) * 0.02);
    float size = mix(2.2, 5.0, hash(vec2(fi, 9.2))) * uRes.x / 420.0;
    float dd = length((vUv - pos) * uRes);
    float glow = exp(-dd * dd / (size * size));
    float twinkle = 0.55 + 0.45 * sin(w * k + ph * 1.7);
    float inLight = 1.0 - smoothstep(0.1, 0.95, length(pos - vec2(0.05, 0.0)));
    dust += vec3(1.0, 0.95, 0.85) * glow * twinkle * inLight;
  }
  col += dust * 0.11;

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;
