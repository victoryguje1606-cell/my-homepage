/**
 * 가족 그림별 움직임 설정. 좌표는 모두 원본 그림 픽셀 기준입니다.
 *
 * 숫자를 키우면 움직임이 커집니다. 얼굴·글자 주변은 일부러 작게 잡았습니다.
 *  - rot: 회전 폭(도), move: 이동 폭(px), wind: 바람에 흔들리는 폭(px)
 *  - phase: 시작 시점(라디안), freq: 3초 동안 반복 횟수
 */

type Vec2 = [number, number];

export type Region = {
  c: Vec2;
  /** 타원 반지름 또는 사각형 절반 크기 */
  r: Vec2;
  shape?: "ellipse" | "rect";
  /** 타원: 움직임이 100%인 안쪽 비율(0..1) / 사각형: 가장자리 부드러운 폭(px) */
  inner?: number;
  pivot?: Vec2;
  rot?: number;
  move?: Vec2;
  phase?: number;
  freq?: number;
  wind?: number;
  windScale?: number;
  /** 아래로 갈수록 크게 흔들림 (커튼·머리끝·치맛단) */
  grow?: boolean;
};

export type Eye = {
  c: Vec2;
  r: Vec2;
  /** 루프 안에서 깜빡이는 시점(초) */
  blinkAt: number;
  /** 눈꺼풀 색을 가져올 깨끗한 피부 위치 (블러셔·그림자 없는 곳) */
  skin: Vec2;
  /** 속눈썹 두께(px) */
  lash: number;
};

export type Glint = { c: Vec2; radius: number; strength: number; freq?: number; phase?: number };

export type Scene = {
  camera: { focus: Vec2; zoom: number; pan: number };
  regions: Region[];
  eyes: Eye[];
  glints: Glint[];
  /** 해 위치(화면 비율 0..1)·햇살 세기·빛줄기 세기 */
  sun: { uv: Vec2; key: number; rays: number };
  /** 먼지·바닥 나뭇잎 햇살 무늬·무늬 시작 높이(0..1)·따뜻한 정도(0..1) */
  air: { dust: number; dapple: number; dappleFromY: number; warmth: number };
};

const deg = Math.PI / 180;

export const scenes = {
  /** 햇살 드는 침대 위의 네 가족 (1760×893) */
  together: {
    camera: { focus: [760, 380], zoom: 0.016, pan: 2.5 },
    regions: [
      // 창밖 나무와 하늘
      { c: [450, 95], r: [200, 110], inner: 0.4, wind: 1.6, windScale: 90 },
      { c: [930, 80], r: [190, 85], inner: 0.4, wind: 1.1, windScale: 140, phase: 1 },
      // 커튼 (침대 머리판·스탠드는 피해서)
      { c: [200, 90], r: [90, 90], shape: "rect", inner: 40, wind: 2.2, windScale: 90, grow: true, phase: 1.1 },
      { c: [80, 420], r: [60, 110], shape: "rect", inner: 30, wind: 2, windScale: 120, grow: true, phase: 0.3 },
      { c: [1230, 110], r: [120, 110], shape: "rect", inner: 40, wind: 2.2, windScale: 110, grow: true, phase: 2 },
      { c: [1420, 300], r: [80, 300], shape: "rect", inner: 40, wind: 2.8, windScale: 110, grow: true, phase: 2.3 },
      { c: [1640, 380], r: [110, 380], shape: "rect", inner: 40, wind: 2.5, windScale: 120, grow: true, phase: 2.7 },
      // 엄마: 고개·머리끝·호흡
      { c: [520, 320], r: [150, 170], inner: 0.55, pivot: [545, 450], rot: 0.7 * deg, move: [0, 1.2] },
      { c: [395, 400], r: [60, 90], inner: 0.3, wind: 2.2, windScale: 60, grow: true, phase: 0.5 },
      { c: [470, 580], r: [170, 150], inner: 0.4, move: [0, -1.8], phase: 0.9 },
      // 큰딸: 고개·포니테일·박수
      { c: [722, 240], r: [110, 115], inner: 0.55, pivot: [735, 330], rot: 1 * deg, phase: 1.4 },
      { c: [640, 270], r: [45, 110], inner: 0.3, wind: 2.5, windScale: 50, grow: true, phase: 1.9 },
      { c: [787, 355], r: [40, 38], inner: 0.3, move: [0, 2.2], freq: 2 },
      // 작은딸: 아빠가 들어 올린 몸이 살짝 오르내림 + 고개
      { c: [1040, 420], r: [190, 260], inner: 0.45, move: [0, 3.5], phase: 2.2 },
      { c: [1010, 285], r: [105, 105], inner: 0.55, pivot: [1010, 360], rot: 1.2 * deg, phase: 2.6 },
      // 아빠: 고개·호흡
      { c: [640, 585], r: [130, 110], inner: 0.5, pivot: [730, 640], rot: 0.6 * deg, phase: 3.4 },
      { c: [900, 720], r: [260, 110], inner: 0.4, move: [0, -2], phase: 0.2 },
    ],
    eyes: [
      { c: [570, 301], r: [12, 13], blinkAt: 0.55, skin: [585, 279], lash: 3.5 },
      { c: [736, 234], r: [11, 10], blinkAt: 1.45, skin: [762, 226], lash: 3 },
      { c: [789, 229], r: [7, 10], blinkAt: 1.45, skin: [762, 226], lash: 3 },
      { c: [989, 284], r: [10, 10], blinkAt: 2.35, skin: [1014, 272], lash: 3 },
      { c: [1039, 273], r: [9, 9], blinkAt: 2.35, skin: [1014, 272], lash: 3 },
      { c: [690, 553], r: [10, 11], blinkAt: 0.95, skin: [712, 560], lash: 3 },
    ],
    glints: [],
    sun: { uv: [0.55, 0], key: 0.1, rays: 0.1 },
    air: { dust: 0.1, dapple: 0, dappleFromY: 1, warmth: 0.7 },
  },

  /** 꽃무늬 원피스를 입고 뒤돌아보는 딸 (1086×1448) */
  daughter: {
    camera: { focus: [560, 520], zoom: 0.018, pan: 2.5 },
    regions: [
      { c: [565, 420], r: [250, 260], inner: 0.6, pivot: [560, 670], rot: 0.8 * deg, move: [0, 1], phase: 0.4 },
      // 단발 끝·잔머리·어깨 리본
      { c: [370, 525], r: [70, 115], inner: 0.3, wind: 3, windScale: 70, grow: true, phase: 1 },
      { c: [778, 495], r: [65, 120], inner: 0.3, wind: 3, windScale: 70, grow: true, phase: 1.7 },
      { c: [560, 215], r: [150, 45], inner: 0.3, wind: 1.5, windScale: 40, phase: 0.2 },
      { c: [462, 700], r: [40, 40], inner: 0.3, wind: 2, windScale: 30, phase: 2 },
      { c: [625, 800], r: [35, 60], inner: 0.3, wind: 2.2, windScale: 30, grow: true, phase: 2.4 },
      // 치맛단·호흡
      { c: [660, 1330], r: [330, 140], inner: 0.3, wind: 3, windScale: 120, grow: true, phase: 0.8 },
      { c: [560, 900], r: [260, 280], inner: 0.4, move: [0, -1.6], phase: 1.2 },
      // 가로수·화단
      { c: [940, 50], r: [180, 90], inner: 0.3, wind: 3, windScale: 70, phase: 0.3 },
      { c: [520, 25], r: [200, 60], inner: 0.3, wind: 2.5, windScale: 60, phase: 1.2 },
      { c: [250, 170], r: [230, 80], inner: 0.3, wind: 1.6, windScale: 50, phase: 2.1 },
      { c: [720, 140], r: [90, 55], inner: 0.3, wind: 1.6, windScale: 50, phase: 2.8 },
      { c: [1030, 370], r: [80, 90], inner: 0.3, wind: 2.8, windScale: 50, phase: 0.6 },
    ],
    eyes: [
      { c: [458, 486], r: [27, 32], blinkAt: 2.0, skin: [530, 470], lash: 6 },
      { c: [609, 507], r: [30, 28], blinkAt: 2.0, skin: [530, 470], lash: 6 },
    ],
    glints: [
      { c: [215, 120], radius: 25, strength: 0.08 },
      { c: [560, 140], radius: 25, strength: 0.06, freq: 2, phase: 1 },
      { c: [860, 25], radius: 30, strength: 0.06, phase: 2 },
      { c: [1050, 190], radius: 25, strength: 0.05, phase: 3 },
    ],
    sun: { uv: [1, 0], key: 0.12, rays: 0.08 },
    air: { dust: 0.06, dapple: 0.045, dappleFromY: 0.38, warmth: 0.8 },
  },

  /** 과학융합영재원 합격 안내문을 들고 기뻐하는 딸 (1254×1254) */
  proud: {
    camera: { focus: [560, 520], zoom: 0.016, pan: 2 },
    regions: [
      // 번쩍 든 팔 (어깨 기준)
      { c: [200, 210], r: [170, 230], inner: 0.5, pivot: [150, 430], rot: 1.2 * deg },
      { c: [520, 420], r: [230, 250], inner: 0.6, pivot: [540, 690], rot: 0.8 * deg, move: [0, 1.4], phase: 0.9 },
      { c: [110, 600], r: [80, 150], inner: 0.3, wind: 2.5, windScale: 70, grow: true, phase: 1.5 },
      // 합격 안내문: 통째로만 살짝 움직여 글자가 휘지 않음
      { c: [935, 850], r: [290, 330], shape: "rect", inner: 50, pivot: [935, 1000], rot: 0.25 * deg, move: [0, 2.5], phase: 0.6 },
      { c: [380, 1000], r: [300, 260], inner: 0.4, move: [0, -1.8], phase: 1.3 },
      // 나뭇잎
      { c: [60, 120], r: [90, 120], inner: 0.3, wind: 3, windScale: 60, phase: 0.4 },
      { c: [520, 60], r: [180, 80], inner: 0.3, wind: 3, windScale: 70, phase: 1.1 },
      { c: [50, 560], r: [60, 170], inner: 0.3, wind: 2, windScale: 60, phase: 2.2 },
    ],
    eyes: [],
    glints: [
      { c: [850, 465], radius: 40, strength: 0.25, freq: 2 },
      { c: [1170, 520], radius: 60, strength: 0.22, freq: 2, phase: 1.6 },
      { c: [985, 595], radius: 22, strength: 0.18, phase: 0.8 },
      { c: [910, 985], radius: 55, strength: 0.16, phase: 2.4 },
      { c: [760, 860], radius: 40, strength: 0.06, phase: 3.5 },
      { c: [1140, 860], radius: 40, strength: 0.06, phase: 4.2 },
    ],
    sun: { uv: [0.15, -0.05], key: 0.1, rays: 0.1 },
    air: { dust: 0.08, dapple: 0, dappleFromY: 1, warmth: 0.7 },
  },
} satisfies Record<string, Scene>;

export type SceneId = keyof typeof scenes;
